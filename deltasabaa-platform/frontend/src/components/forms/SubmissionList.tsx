import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@lib/api'
import { FileCheck, Clock, AlertCircle, CheckCircle, XCircle, Archive } from 'lucide-react'

interface SubmissionListProps { limit?: number }

const statusConfig = {
  Draft: { icon: Clock, color: 'text-gray-400', bg: 'bg-gray-700/30' },
  Pending: { icon: AlertCircle, color: 'text-tactical-warning', bg: 'bg-tactical-warning/10' },
  UnderReview: { icon: FileCheck, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  Approved: { icon: CheckCircle, color: 'text-tactical-success', bg: 'bg-tactical-success/10' },
  Rejected: { icon: XCircle, color: 'text-tactical-alert', bg: 'bg-tactical-alert/10' },
  Archived: { icon: Archive, color: 'text-gray-500', bg: 'bg-gray-800' },
}

export const SubmissionList: React.FC<SubmissionListProps> = ({ limit }) => {
  const { data, isLoading } = useQuery({ queryKey: ['submissions'], queryFn: () => api.get('/formsubmissions').then((r) => r.data) })
  if (isLoading) return <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="tactical-card animate-pulse h-16" />)}</div>
  const submissions = limit ? data?.data?.slice(0, limit) : data?.data
  return (
    <div className="space-y-2">
      {submissions?.map((sub: any) => {
        const config = statusConfig[sub.status as keyof typeof statusConfig] || statusConfig.Draft
        const Icon = config.icon
        return (
          <div key={sub.id} className="tactical-card py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${config.bg}`}><Icon size={14} className={config.color} /></div>
                <div>
                  <p className="text-xs text-white font-medium">{sub.name || sub.code}</p>
                  <p className="text-[10px] text-gray-500">by {sub.submittedBy || 'Unknown'} · {sub.createdAt ? new Date(sub.createdAt).toLocaleDateString() : 'N/A'}</p>
                </div>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${config.color} ${config.bg}`}>{sub.status}</span>
            </div>
          </div>)
      })}
    </div>
  )
}
