import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@lib/api'
import { PermissionGuard } from '@components/auth/PermissionGuard'
import { FileText, Plus, Settings } from 'lucide-react'
import type { FormTemplate } from '@types/form'

interface FormTemplateListProps { onSelect: (template: FormTemplate) => void; onCreate?: () => void }

export const FormTemplateList: React.FC<FormTemplateListProps> = ({ onSelect, onCreate }) => {
  const { data, isLoading } = useQuery({ queryKey: ['form-templates'], queryFn: () => api.get('/formtemplates').then((r) => r.data) })

  if (isLoading) return <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="tactical-card animate-pulse h-20" />)}</div>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Form Templates</h2>
        <PermissionGuard requiredPermission="forms:admin">
          <button onClick={onCreate} className="tactical-btn-primary flex items-center gap-2"><Plus size={14} />New Template</button>
        </PermissionGuard>
      </div>
      <div className="grid gap-3">
        {data?.map((template: FormTemplate) => (
          <div key={template.id} onClick={() => onSelect(template)} className="tactical-card cursor-pointer hover:border-tactical-gold/50 transition-colors group">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <FileText size={18} className="text-tactical-gold mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-tactical-gold transition-colors">{template.name}</h3>
                  <p className="text-[10px] text-gray-500 mt-1">{template.fieldCount} fields · v{template.version} · {template.code}</p>
                </div>
              </div>
              <PermissionGuard requiredPermission="forms:admin" hideOnDeny><Settings size={14} className="text-gray-600 hover:text-gray-400" /></PermissionGuard>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
