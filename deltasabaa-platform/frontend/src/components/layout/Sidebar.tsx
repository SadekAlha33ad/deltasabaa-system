import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '@context/AuthContext'
import { PermissionGuard } from '@components/auth/PermissionGuard'
import { Shield, MapPin, FileText, LayoutDashboard, LogOut } from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', permission: null },
  { to: '/deployments', icon: MapPin, label: 'Deployments', permission: 'deployments:read' },
  { to: '/forms', icon: FileText, label: 'Forms', permission: 'forms:read' },
]

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth()
  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-tactical-800 border-r border-tactical-700 flex flex-col">
      <div className="p-6 border-b border-tactical-700">
        <div className="flex items-center gap-3">
          <Shield size={24} className="text-tactical-gold" />
          <div>
            <h1 className="text-sm font-bold text-white tracking-wider">DELTA SABAA</h1>
            <p className="text-[9px] text-gray-500 uppercase tracking-widest">Tactical Control</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const link = (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-medium uppercase tracking-wider transition-all ${isActive ? 'bg-tactical-gold/10 text-tactical-gold border border-tactical-gold/30' : 'text-gray-400 hover:text-white hover:bg-tactical-700'}`}>
              <item.icon size={16} />{item.label}
            </NavLink>
          )
          return item.permission ? <PermissionGuard key={item.to} requiredPermission={item.permission} hideOnDeny>{link}</PermissionGuard> : link
        })}
      </nav>
      <div className="p-4 border-t border-tactical-700">
        <div className="mb-3 px-4">
          <p className="text-[10px] text-gray-500">Logged in as</p>
          <p className="text-xs text-white font-medium">{user?.name}</p>
          <p className="text-[10px] text-tactical-gold">{user?.role}</p>
        </div>
        <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white hover:bg-tactical-700 transition-colors"><LogOut size={14} />Sign Out</button>
      </div>
    </aside>
  )
}
