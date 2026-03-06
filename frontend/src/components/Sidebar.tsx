import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Hotel, CalendarCheck, LogOut } from 'lucide-react';

const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm z-20">
      <div className="h-16 flex items-center justify-center border-b border-slate-100">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 text-transparent bg-clip-text">
          Pousada<span className="font-light text-slate-500">Mgr</span>
        </h1>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        <NavLink
            to="/"
            className={({ isActive }) =>
            `flex items-center px-4 py-3 text-slate-600 rounded-xl transition-all duration-200 group ${
                isActive ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'hover:bg-slate-50 hover:text-slate-900'
            }`
            }
        >
            <LayoutDashboard className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" />
            <span className="font-medium">Dashboard</span>
        </NavLink>

        <NavLink
            to="/quartos"
            className={({ isActive }) =>
            `flex items-center px-4 py-3 text-slate-600 rounded-xl transition-all duration-200 group ${
                isActive ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'hover:bg-slate-50 hover:text-slate-900'
            }`
            }
        >
            <Hotel className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" />
            <span className="font-medium">Mapa de Quartos</span>
        </NavLink>

        <NavLink
            to="/reservas"
            className={({ isActive }) =>
            `flex items-center px-4 py-3 text-slate-600 rounded-xl transition-all duration-200 group ${
                isActive ? 'bg-indigo-50 text-indigo-600 shadow-sm' : 'hover:bg-slate-50 hover:text-slate-900'
            }`
            }
        >
            <CalendarCheck className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" />
            <span className="font-medium">Reservas</span>
        </NavLink>
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button className="flex items-center w-full px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors duration-200">
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-medium">Sair</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
