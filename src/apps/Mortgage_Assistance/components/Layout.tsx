import React from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { email, role, logout } = useAuth();

  return (
    <div className="min-h-screen bg-usb-gray font-sans">
      <Sidebar />

      {/* Top bar */}
      <header className="fixed top-0 left-60 right-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-10">
        <span className="text-usb-navy font-semibold text-lg">
          Mortgage Assistance Platform
        </span>

        {/* User info + logout */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-700 leading-tight">{email}</p>
            <p className="text-xs text-gray-400 leading-tight capitalize">{role}</p>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
            }`}
          >
            {role === 'admin' ? 'Admin' : 'Evaluator'}
          </span>
          <button
            onClick={logout}
            className="ml-1 text-sm text-gray-500 hover:text-red-600 font-medium transition-colors border border-gray-200 hover:border-red-300 px-3 py-1.5 rounded-lg"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="ml-60 mt-16 min-h-[calc(100vh-4rem)] bg-usb-gray overflow-auto p-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;
