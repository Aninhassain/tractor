import React from 'react';
import { FiMenu, FiBell, FiUser } from 'react-icons/fi';

const Header = ({ onMenuClick, alertCount = 0 }) => {
  return (
    <header className="h-16 bg-white shadow-sm flex items-center justify-between px-4 lg:px-6">
      {/* Left side */}
      <div className="flex items-center">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 lg:hidden"
        >
          <FiMenu className="text-xl" />
        </button>
        <div className="ml-4 lg:ml-0">
          <h2 className="text-lg font-semibold text-gray-800">
            Tractor Fleet Management
          </h2>
          <p className="text-xs text-gray-500 hidden sm:block">
            Monitor and manage your tractor fleet efficiently
          </p>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center space-x-4">
        {/* Notifications */}
        <button className="relative p-2 rounded-lg text-gray-600 hover:bg-gray-100">
          <FiBell className="text-xl" />
          {alertCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
              {alertCount > 9 ? '9+' : alertCount}
            </span>
          )}
        </button>

        {/* User */}
        <div className="flex items-center space-x-3 pl-4 border-l">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-gray-700">Admin User</p>
            <p className="text-xs text-gray-500">Fleet Manager</p>
          </div>
          <div className="w-10 h-10 rounded-full gradient-red flex items-center justify-center">
            <FiUser className="text-white text-lg" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
