import React from 'react'
import { PermissionGuard } from '@components/auth/PermissionGuard'
import { MapPin, Edit3, Trash2 } from 'lucide-react'

const deployments = [
  { id: 1, hub: 'Marib Sector', status: 'Active', team: 'Alpha-7', risk: 'High', personnel: 12 },
  { id: 2, hub: 'Aden Port', status: 'Standby', team: 'Bravo-3', risk: 'Medium', personnel: 8 },
  { id: 3, hub: 'Sanaa Corridor', status: 'Active', team: 'Charlie-1', risk: 'Critical', personnel: 15 },
  { id: 4, hub: 'Taiz Checkpoint', status: 'Completed', team: 'Delta-4', risk: 'Low', personnel: 6 },
]

export const DeploymentsPage: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div><h1 className="text-xl font-bold text-white">Active Deployments</h1><p className="text-xs text-gray-500 mt-1">Field operation status and management</p></div>
      <PermissionGuard requiredPermission="deployments:modify"><button className="tactical-btn-primary">+ New Deployment</button></PermissionGuard>
    </div>
    <div className="tactical-card overflow-hidden">
      <table className="w-full">
        <thead><tr className="border-b border-tactical-700">
          <th className="text-left text-[10px] text-gray-500 uppercase tracking-wider py-3 px-4">Hub</th>
          <th className="text-left text-[10px] text-gray-500 uppercase tracking-wider py-3 px-4">Team</th>
          <th className="text-left text-[10px] text-gray-500 uppercase tracking-wider py-3 px-4">Status</th>
          <th className="text-left text-[10px] text-gray-500 uppercase tracking-wider py-3 px-4">Risk</th>
          <th className="text-left text-[10px] text-gray-500 uppercase tracking-wider py-3 px-4">Personnel</th>
          <th className="text-right text-[10px] text-gray-500 uppercase tracking-wider py-3 px-4">Actions</th>
        </tr></thead>
        <tbody>
          {deployments.map((d) => (
            <tr key={d.id} className="border-b border-tactical-700/50 hover:bg-tactical-700/30 transition-colors">
              <td className="py-3 px-4"><div className="flex items-center gap-2"><MapPin size={14} className="text-tactical-gold" /><span className="text-xs text-white">{d.hub}</span></div></td>
              <td className="py-3 px-4 text-xs text-gray-300">{d.team}</td>
              <td className="py-3 px-4"><span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${d.status === 'Active' ? 'bg-tactical-success/20 text-tactical-success' : d.status === 'Standby' ? 'bg-tactical-warning/20 text-tactical-warning' : 'bg-gray-700/50 text-gray-400'}`}>{d.status}</span></td>
              <td className="py-3 px-4"><span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${d.risk === 'Critical' ? 'bg-tactical-alert/20 text-tactical-alert' : d.risk === 'High' ? 'bg-orange-500/20 text-orange-400' : d.risk === 'Medium' ? 'bg-tactical-warning/20 text-tactical-warning' : 'bg-tactical-success/20 text-tactical-success'}`}>{d.risk}</span></td>
              <td className="py-3 px-4 text-xs text-gray-300">{d.personnel}</td>
              <td className="py-3 px-4"><div className="flex items-center justify-end gap-2"><PermissionGuard requiredPermission="deployments:modify" hideOnDeny><button className="p-1.5 text-gray-500 hover:text-tactical-gold transition-colors"><Edit3 size={14} /></button><button className="p-1.5 text-gray-500 hover:text-tactical-alert transition-colors"><Trash2 size={14} /></button></PermissionGuard></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)
