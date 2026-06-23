import React from 'react'
import { Bell, Search } from 'lucide-react'

export const Header: React.FC = () => (
  <header className="h-16 bg-tactical-800 border-b border-tactical-700 flex items-center justify-between px-6">
    <div className="flex items-center gap-3 flex-1 max-w-md">
      <Search size={16} className="text-gray-500" />
      <input type="text" placeholder="Search operations, personnel, deployments..." className="bg-transparent text-xs text-gray-300 placeholder-gray-600 outline-none w-full" />
    </div>
    <div className="flex items-center gap-4">
      <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
        <Bell size={18} /><span className="absolute top-1 right-1 w-2 h-2 bg-tactical-alert rounded-full" />
      </button>
    </div>
  </header>
)
