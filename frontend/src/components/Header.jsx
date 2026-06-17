import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Server, LogOut, BookOpen } from 'lucide-react';

export default function Header({ user, onLogout }) {
  const [serverId, setServerId] = useState('Loading...');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/server-status')
      .then(res => res.json())
      .then(data => {
        setServerId(data.serverId || 'Unknown');
      })
      .catch(err => {
        console.error('Error fetching server status:', err);
        setServerId('Offline');
      });
  }, []);

  const handleLogoutClick = () => {
    onLogout();
    navigate('/login');
  };

  // Get Server Badge styles & text dynamically (CRITICAL FOR ALB DEMO)
  const getServerBadgeProps = () => {
    const cleanId = String(serverId).trim();
    if (cleanId === '1' || cleanId === 'Server 1') {
      return {
        text: '🟢 Connected to: Server 1',
        classes: 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)] animate-pulse'
      };
    } else if (cleanId === '2' || cleanId === 'Server 2') {
      return {
        text: '🔵 Connected to: Server 2',
        classes: 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.15)] animate-pulse'
      };
    } else {
      return {
        text: '⚪ Server Status: Unknown',
        classes: 'bg-gray-500/10 border-gray-500/30 text-gray-400'
      };
    }
  };

  const badgeProps = getServerBadgeProps();

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0e1726]/80 border-b border-gray-800 shadow-lg px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
        {/* Logo and App name */}
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent tracking-wide">
            Study Group <span className="text-blue-500">Finder</span>
          </span>
        </Link>

        {/* Action controls */}
        <div className="flex items-center flex-wrap gap-4 justify-center">
          {/* Server Indicator (CRITICAL REQUIREMENT FOR ALB DEMO) */}
          <div className={`flex items-center space-x-2 border rounded-full px-4.5 py-1.5 text-xs font-bold tracking-wide transition-all duration-300 ${badgeProps.classes}`}>
            <Server className="h-3.5 w-3.5" />
            <span>{badgeProps.text}</span>
          </div>

          {/* User profile actions */}
          {user ? (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-blue-950/40 border border-blue-900/50 rounded-lg px-3 py-1">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                  {user.name ? user.name[0] : 'U'}
                </div>
                <span className="text-sm font-medium text-gray-300 max-w-[150px] truncate">
                  {user.name}
                </span>
              </div>
              <button
                onClick={handleLogoutClick}
                className="flex items-center space-x-1.5 text-gray-400 hover:text-red-400 text-sm font-semibold transition-colors duration-200"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3 text-sm font-semibold">
              <Link
                to="/login"
                className="text-gray-300 hover:text-white px-3 py-1.5 transition-colors duration-200"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg shadow-md hover:shadow-blue-500/25 transition-all duration-200"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
