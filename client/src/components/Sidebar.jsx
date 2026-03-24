import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiTruck,
  FiActivity,
  FiAlertTriangle,
  FiSettings,
  FiPlusCircle,
  FiList
} from 'react-icons/fi';

const Sidebar = ({ isOpen, onClose }) => {
  const navItems = [
    { path: '/', icon: FiHome, label: 'Dashboard' },
    { path: '/tractors', icon: FiTruck, label: 'Tractors' },
    { path: '/tractors/add', icon: FiPlusCircle, label: 'Add Tractor' },
    { path: '/usage', icon: FiActivity, label: 'Usage Logs' },
    { path: '/usage/add', icon: FiList, label: 'Add Usage' },
    { path: '/alerts', icon: FiAlertTriangle, label: 'Alerts' },
    { path: '/health-check', icon: FiSettings, label: 'Health Check' },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-30 h-screen w-64 bg-white shadow-xl flex flex-col
        transform transition-transform duration-300 ease-in-out
        lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="h-16 flex items-center px-6 gradient-red">
          <FiTruck className="text-white text-2xl mr-3" />
          <div>
            <h1 className="text-white font-bold text-lg">Fleet Manager</h1>
            <p className="text-red-200 text-xs">Tractor Management</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-4 flex-1 overflow-y-auto">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) => `
                    flex items-center px-4 py-3 rounded-lg transition-all duration-200
                    ${isActive
                      ? 'bg-red-50 text-red-600 font-medium'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }
                  `}
                >
                  <item.icon className="text-xl mr-3" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="mt-auto p-4 border-t bg-white">
          <div className="text-center text-sm text-gray-500">
            <p className="font-medium text-gray-700">Swaraj Tractors</p>
            <p>Fleet Management v1.0</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
