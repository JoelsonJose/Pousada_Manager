import React, { useState } from 'react';
import { X, Clock, Calendar, User, CheckCircle, AlertTriangle, Droplets, PenTool, ChevronLeft, ChevronRight } from 'lucide-react';

// Define the Room interface
import { getRooms, updateRoomStatus, type Room } from '../services/api';

// Use API Room interface
// interface Room { ... } removed

// Dummy data for rooms
// Initial state should be empty
// const initialRooms: Room[] = [];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Disponível':
      return 'bg-emerald-500 shadow-emerald-200 ring-emerald-300';
    case 'Ocupado':
      return 'bg-rose-500 shadow-rose-200 ring-rose-300';
    case 'Limpeza':
      return 'bg-amber-500 shadow-amber-200 ring-amber-300';
    case 'Manutenção':
      return 'bg-slate-500 shadow-slate-200 ring-slate-300';
    default:
      return 'bg-slate-200 shadow-slate-100 ring-slate-300';
  }
};

const getStatusIcon = (status: string) => {
    switch (status) {
        case 'Disponível': return <CheckCircle className="w-5 h-5" />;
        case 'Ocupado': return <User className="w-5 h-5" />;
        case 'Limpeza': return <Droplets className="w-5 h-5" />;
        case 'Manutenção': return <PenTool className="w-5 h-5" />;
        default: return <AlertTriangle className="w-5 h-5" />;
    }
}

const RoomMap: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  // Default to September 2026 where data exists
  const [currentDate, setCurrentDate] = useState(new Date('2026-09-01T12:00:00'));

  React.useEffect(() => {
    const fetchRooms = async () => {
        setLoading(true);
        try {
            // Format to YYYY-MM-DD
            const formattedDate = currentDate.toISOString().split('T')[0];
            const data = await getRooms(formattedDate);
            setRooms(data);
        } catch (error) {
            console.error("Failed to fetch rooms", error);
        } finally {
            setLoading(false);
        }
    };
    fetchRooms();
  }, [currentDate]);

  const handlePrevDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 1);
    setCurrentDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 1);
    setCurrentDate(newDate);
  };
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleRoomClick = (room: Room) => {
    setSelectedRoom(room);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setTimeout(() => setSelectedRoom(null), 300); // Wait for animation
  };

  const handleStatusChange = async (newStatus: string) => {
    if (selectedRoom) {
      try {
        const updatedRoom = await updateRoomStatus(selectedRoom.id, newStatus);
        
        const updatedRooms = rooms.map(r => r.id === selectedRoom.id ? updatedRoom : r);
        setRooms(updatedRooms);
        setSelectedRoom(updatedRoom);
      } catch (error) {
        console.error("Failed to update status", error);
        alert("Erro ao atualizar status do quarto.");
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-800">Mapa de Quartos</h1>
           <p className="text-slate-500 mt-1">Gerencie a ocupação em tempo real</p>
        </div>
        
        <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-lg p-1 shadow-sm">
            <button onClick={handlePrevDay} className="p-2 hover:bg-slate-100 rounded-md transition-colors text-slate-600">
                <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-2 px-4 min-w-[160px] justify-center">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="text-sm font-semibold capitalize text-slate-700">
                    {currentDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
            </div>
            <button onClick={handleNextDay} className="p-2 hover:bg-slate-100 rounded-md transition-colors text-slate-600">
                <ChevronRight className="w-5 h-5" />
            </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {rooms.map((room) => (
          <div
            key={room.id}
            onClick={() => handleRoomClick(room)}
            className={`cursor-pointer rounded-2xl shadow-lg p-6 text-white text-center transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 relative overflow-hidden group ${getStatusColor(room.status)}`}
          >
             <div className="absolute top-0 right-0 p-3 opacity-50 group-hover:opacity-100 transition-opacity">
                 {getStatusIcon(room.status)}
             </div>
            <h2 className="text-4xl font-bold mb-2 opacity-90">{room.number}</h2>
            <div className="border-t border-white/20 my-3"></div>
            <p className="text-lg font-medium opacity-90">{room.type}</p>
            <span className="inline-block mt-2 px-3 py-1 bg-white/20 rounded-full text-sm font-semibold backdrop-blur-sm shadow-sm ring-1 ring-white/30">
                {room.status}
            </span>
          </div>
        ))}
      </div>

       {/* Overlay */}
       {isDrawerOpen && (
        <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300"
            onClick={closeDrawer}
        ></div>
      )}

      {/* Drawer */}
      <div className={`fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        {selectedRoom && (
            <div className="h-full flex flex-col">
                <div className={`p-6 ${getStatusColor(selectedRoom.status)} text-white`}>
                    <div className="flex justify-between items-start mb-4">
                        <h2 className="text-3xl font-bold">Quarto {selectedRoom.number}</h2>
                        <button onClick={closeDrawer} className="p-1 rounded-full hover:bg-white/20 transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                    <div className="flex items-center space-x-2 opacity-90">
                        {getStatusIcon(selectedRoom.status)}
                        <span className="font-semibold text-lg">{selectedRoom.status}</span>
                    </div>
                    <p className="mt-2 opacity-80">{selectedRoom.type}</p>
                </div>

                <div className="p-6 flex-1 overflow-y-auto space-y-6">
                    {/* Status Changer */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Alterar Status</label>
                        <div className="grid grid-cols-2 gap-2">
                             {(['Disponível', 'Ocupado', 'Limpeza', 'Manutenção'] as const).map((status) => (
                                <button
                                    key={status}
                                    onClick={() => handleStatusChange(status)}
                                    className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${selectedRoom.status === status ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                >
                                    {status}
                                </button>
                             ))}
                        </div>
                    </div>

                    {/* Quick History / Info */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-slate-800 border-b pb-2">Informações</h3>
                        
                        {selectedRoom.currentGuest && (
                             <div className="flex items-start space-x-3">
                                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                    <User className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-800">Hóspede Atual</p>
                                    <p className="text-sm text-slate-500">{selectedRoom.currentGuest}</p>
                                </div>
                            </div>
                        )}

                        <div className="flex items-start space-x-3">
                             <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                                <Clock className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-800">Última Limpeza</p>
                                <p className="text-sm text-slate-500">{selectedRoom.lastCleaned || 'N/A'}</p>
                            </div>
                        </div>

                         <div className="flex items-start space-x-3">
                             <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                <Calendar className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-800">Próxima Reserva</p>
                                <p className="text-sm text-slate-500">{selectedRoom.nextBooking || 'Nenhuma agendada'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t bg-slate-50">
                    <button className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-700 hover:shadow-xl transition-all duration-300 flex justify-center items-center">
                        <User className="w-5 h-5 mr-2" />
                        Nova Reserva
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default RoomMap;
