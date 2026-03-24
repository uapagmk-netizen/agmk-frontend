import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Menu } from 'lucide-react';

const Navbar = () => {
  return (
    <div className="absolute top-0 left-0 w-full z-20 border-b border-white/20">
      <div className="container mx-auto px-4 py-6 flex justify-between items-center text-white">
        
        {/* Logo Qismi */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 border-2 border-white flex items-center justify-center text-xl font-bold rounded-sm">
            T
          </div>
          <div className="leading-tight">
            <h1 className="text-lg font-bold uppercase tracking-wider">Tony Underhill</h1>
            <p className="text-[10px] tracking-widest opacity-80 uppercase">Chartered Tax Adviser</p>
          </div>
        </div>

        {/* Menyu Linklari */}
        <div className="hidden md:flex space-x-8 text-sm font-semibold uppercase tracking-wide">
          <Link to="/" className="hover:text-gray-300 transition">Home</Link>
          <Link to="#" className="hover:text-gray-300 transition">About</Link>
          <Link to="#" className="hover:text-gray-300 transition">Blog</Link>
          <Link to="#" className="hover:text-gray-300 transition">Contact</Link>
        </div>

        {/* Mobil Menyu Icon */}
        <div className="md:hidden">
            <Menu size={28} />
        </div>

      </div>
    </div>
  );
};

export default Navbar;