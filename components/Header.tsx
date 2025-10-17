
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="p-4 sm:p-6 border-b border-slate-700/50 flex items-center justify-between bg-slate-900/70 backdrop-blur-sm sticky top-0 z-10">
      <div className="flex items-center space-x-3">
        <div className="p-1 rounded-lg bg-slate-700/50 flex items-center justify-center">
          <img src="https://www.apexvru.com/images/Apex-favicon.svg" alt="APEX Energy Logo" className="h-8 w-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          APEX Energy
        </h1>
      </div>
       <div className="hidden sm:block">
          <p className="text-slate-400 text-sm">Client Pipeline Dashboard</p>
       </div>
    </header>
  );
};

export default Header;