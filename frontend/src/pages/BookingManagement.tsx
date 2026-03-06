import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash } from 'lucide-react';
import { getBookings, createBooking, updateBooking, deleteBooking, type Booking } from '../services/api';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Confirmada':
      return 'bg-green-100 text-green-800';
    case 'Pendente':
      return 'bg-yellow-100 text-yellow-800';
    case 'Cancelada':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const BookingManagement: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
        const data = await getBookings();
        setBookings(data);
    } catch (err) {
        console.error("Error fetching bookings", err);
        setError("Erro ao carregar reservas.");
    } finally {
        setLoading(false);
    }
  };

  const openNewBookingModal = () => {
    setEditingBooking(null);
    setIsModalOpen(true);
    setError(null);
    setSuccess(null);
  };

  const openEditBookingModal = (booking: Booking) => {
    setEditingBooking(booking);
    setIsModalOpen(true);
    setError(null);
    setSuccess(null);
  };

  const handleDeleteBooking = async (id: number) => {
    if (!window.confirm('Tem certeza que deseja excluir esta reserva?')) return;
    
    setLoading(true);
    try {
        await deleteBooking(id);
        setBookings(prev => prev.filter(b => b.id !== id));
        setSuccess('Reserva excluída com sucesso!');
        setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
        setError('Erro ao excluir reserva.');
    } finally {
        setLoading(false);
    }
  };

  const handleBookingSubmit = async (bookingData: Omit<Booking, 'id'>) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (editingBooking && editingBooking.id) {
        // Update existing booking
        const updatedBooking = await updateBooking(editingBooking.id, { ...bookingData, id: editingBooking.id });
        setBookings(prev => prev.map(b => b.id === editingBooking.id ? updatedBooking : b));
        setSuccess('Reserva atualizada com sucesso!');
      } else {
        // Create new booking
        const createdBooking = await createBooking(bookingData as Booking);
        setBookings(prev => [...prev, createdBooking]);
        setSuccess('Reserva criada com sucesso!');
      }
      setIsModalOpen(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Erro ao salvar reserva.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 animate-fade-in-up">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Gestão de Reservas</h1>
        <button
          onClick={openNewBookingModal}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl flex items-center transition-all duration-300 shadow-lg"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nova Reserva
        </button>
      </div>

      {loading && <div className="text-blue-600 mb-4 font-medium">Carregando...</div>}
      {error && <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-4 border border-red-100">{error}</div>}
      {success && <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-4 border border-green-100">{success}</div>}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Hóspede
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Quarto
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Tipo
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Check-in
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Check-out
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{booking.guestName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{booking.roomNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{booking.roomType}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{booking.checkIn}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{booking.checkOut}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">R$ {booking.totalPrice.toFixed(2)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => openEditBookingModal(booking)} className="text-indigo-600 hover:text-indigo-900 mr-3 p-2 hover:bg-indigo-50 rounded-full transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeleteBooking(booking.id!)} className="text-rose-600 hover:text-rose-900 p-2 hover:bg-rose-50 rounded-full transition-colors">
                      <Trash className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <BookingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleBookingSubmit}
          loading={loading}
          error={error}
          initialData={editingBooking}
        />
      )}
    </div>
  );
};

// Booking Modal Component
interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (bookingData: Omit<Booking, 'id'>) => void;
  loading: boolean;
  error: string | null;
  initialData?: Booking | null;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, onSubmit, loading, error, initialData }) => {
  const [formData, setFormData] = useState({
    guestName: '',
    roomNumber: '',
    roomType: 'Standard',
    checkIn: '',
    checkOut: '',
    totalPrice: '',
    status: 'Pendente',
  });

  useEffect(() => {
    if (isOpen) {
        if (initialData) {
            setFormData({
                guestName: initialData.guestName,
                roomNumber: initialData.roomNumber,
                roomType: initialData.roomType,
                checkIn: initialData.checkIn,
                checkOut: initialData.checkOut,
                totalPrice: initialData.totalPrice.toString(),
                status: initialData.status,
            });
        } else {
            setFormData({
                guestName: '',
                roomNumber: '',
                roomType: 'Standard',
                checkIn: '',
                checkOut: '',
                totalPrice: '',
                status: 'Pendente',
            });
        }
    }
  }, [isOpen, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      totalPrice: parseFloat(formData.totalPrice),
      status: formData.status as Booking['status'],
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm overflow-y-auto h-full w-full flex justify-center items-center z-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full animate-fade-in relative">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">{initialData ? 'Editar Reserva' : 'Nova Reserva'}</h2>
        {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="guestName" className="block text-slate-700 text-sm font-bold mb-2">
              Nome do Hóspede
            </label>
            <input
              type="text"
              id="guestName"
              name="guestName"
              value={formData.guestName}
              onChange={handleChange}
              className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2.5 px-3 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label htmlFor="roomNumber" className="block text-slate-700 text-sm font-bold mb-2">
                Nº Quarto
                </label>
                <input
                type="text"
                id="roomNumber"
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2.5 px-3 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                required
                />
            </div>
             <div>
                <label htmlFor="roomType" className="block text-slate-700 text-sm font-bold mb-2">
                Tipo
                </label>
                <select
                id="roomType"
                name="roomType"
                value={formData.roomType}
                onChange={handleChange}
                className="shadow-sm border border-slate-300 rounded-lg w-full py-2.5 px-3 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                <option value="Standard">Standard</option>
                <option value="Suíte">Suíte</option>
                <option value="Deluxe">Deluxe</option>
                </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label htmlFor="checkIn" className="block text-slate-700 text-sm font-bold mb-2">
                Check-in
                </label>
                <input
                type="date"
                id="checkIn"
                name="checkIn"
                value={formData.checkIn}
                onChange={handleChange}
                className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2.5 px-3 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                required
                />
            </div>
            <div>
                <label htmlFor="checkOut" className="block text-slate-700 text-sm font-bold mb-2">
                Check-out
                </label>
                <input
                type="date"
                id="checkOut"
                name="checkOut"
                value={formData.checkOut}
                onChange={handleChange}
                className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2.5 px-3 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                required
                />
            </div>
          </div>
          <div>
            <label htmlFor="totalPrice" className="block text-slate-700 text-sm font-bold mb-2">
              Preço Total (R$)
            </label>
            <input
              type="number"
              id="totalPrice"
              name="totalPrice"
              value={formData.totalPrice}
              onChange={handleChange}
              className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2.5 px-3 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              required
              min="0"
              step="0.01"
            />
          </div>
          <div>
            <label htmlFor="status" className="block text-slate-700 text-sm font-bold mb-2">
              Status
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="shadow-sm border border-slate-300 rounded-lg w-full py-2.5 px-3 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            >
              <option value="Pendente">Pendente</option>
              <option value="Confirmada">Confirmada</option>
              <option value="Cancelada">Cancelada</option>
            </select>
          </div>
          <div className="flex items-center justify-end space-x-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold py-2.5 px-4 rounded-xl focus:outline-none focus:shadow-outline transition-colors duration-200"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl focus:outline-none focus:shadow-outline transition-all duration-200 shadow-md ${
                loading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              disabled={loading}
            >
              {loading ? 'Salvando...' : 'Salvar Reserva'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingManagement;