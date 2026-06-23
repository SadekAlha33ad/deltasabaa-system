import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@lib/api'
import { FormTemplateList } from '@components/forms/FormTemplateList'
import { DynamicForm } from '@components/forms/DynamicForm'
import { SubmissionList } from '@components/forms/SubmissionList'
import { PermissionGuard } from '@components/auth/PermissionGuard'
import type { FormTemplate } from '@types/form'
import { ArrowLeft } from 'lucide-react'

type ViewMode = 'list' | 'form' | 'submissions'

export const FormsPage: React.FC = () => {
  const [view, setView] = useState<ViewMode>('list')
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplate | null>(null)

  const handleSelectTemplate = (template: FormTemplate) => { setSelectedTemplate(template); setView('form') }
  const handleFormSuccess = () => { setView('submissions') }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {view !== 'list' && <button onClick={() => setView('list')} className="p-2 text-gray-400 hover:text-white transition-colors"><ArrowLeft size={18} /></button>}
          <div>
            <h1 className="text-xl font-bold text-white">{view === 'list' ? 'Dynamic Forms' : view === 'form' ? selectedTemplate?.name : 'Submissions'}</h1>
            <p className="text-xs text-gray-500 mt-1">{view === 'list' ? 'Select a form template to fill out' : view === 'form' ? 'Complete all required fields' : 'Review submitted form data'}</p>
          </div>
        </div>
      </div>
      {view === 'list' && <><FormTemplateList onSelect={handleSelectTemplate} />
        <PermissionGuard requiredPermission="forms:review"><div className="mt-8"><h2 className="text-sm font-bold text-white mb-4">Recent Submissions</h2><SubmissionList limit={5} /></div></PermissionGuard></>}
      {view === 'form' && selectedTemplate && <div className="max-w-2xl"><DynamicForm template={selectedTemplate} onSuccess={handleFormSuccess} onCancel={() => setView('list')} /></div>}
      {view === 'submissions' && <SubmissionList />}
    </div>
  )
}
