import React from 'react'
import { PermissionGuard } from '@components/auth/PermissionGuard'
import { Shield, MapPin, Users, FileText, AlertTriangle, Activity } from 'lucide-react'

const stats = [
  { label: 'Active Deployments', value: '12', icon: MapPin, color: 'text-tactical-gold' },
  { label: 'Personnel Deployed', value: '47', icon: Users, color: 'text-blue-400' },
  { label: 'Pending Reviews', value: '8', icon: FileText, color: 'text-tactical-warning' },
  { label: 'Security Alerts', value: '2', icon: AlertTriangle, color: 'text-tactical-alert' },
]

export const DashboardPage: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-xl font-bold text-white">Mission Control Dashboard</h1>
        <p className="text-xs text-gray-500 mt-1">Real-time operational overview</p>
      </div>
      <div className="flex items-center gap-2 text-[10px] text-gray-500"><Activity size={12} className="text-tactical-success animate-pulse" />System Operational</div>
    </div>
    <div className="grid grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="tactical-card">
          <div className="flex items-center justify-between mb-3"><stat.icon size={18} className={stat.color} /><span className="text-[10px] text-gray-600 uppercase tracking-wider">{stat.label}</span></div>
          <p className="text-2xl font-bold text-white">{stat.value}</p>
        </div>
      ))}
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div className="tactical-card">
        <h3 className="text-sm font-bold text-white mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[{ action: 'Deployment updated', user: 'Cmdr. Al-Hadi', time: '2m ago', hub: 'Marib' },
            { action: 'Personnel assigned', user: 'Ops Manager', time: '15m ago', hub: 'Aden' },
            { action: 'Form submitted', user: 'Field Agent K', time: '32m ago', hub: 'Sanaa' }].map((item, i) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-tactical-700 last:border-0">
              <div><p className="text-xs text-white">{item.action}</p><p className="text-[10px] text-gray-500">{item.user} · {item.hub}</p></div>
              <span className="text-[10px] text-gray-600">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
      <PermissionGuard requiredPermission="deployments:modify" fallback={
        <div className="tactical-card flex items-center justify-center">
          <div className="text-center"><Shield size={32} className="text-tactical-700 mx-auto mb-3" /><p className="text-xs text-gray-500">Action controls locked based on profile context.</p></div>
        </div>}>
        <div className="tactical-card">
          <h3 className="text-sm font-bold text-white mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <button className="tactical-btn-primary w-full">New Deployment</button>
            <button className="tactical-btn-ghost w-full">Emergency Callout</button>
            <button className="tactical-btn-ghost w-full">Generate Report</button>
          </div>
        </div>
      </PermissionGuard>
    </div>
  </div>
)
