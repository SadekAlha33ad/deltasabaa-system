import React, { useState } from 'react'
import { PermissionGuard } from '@components/auth/PermissionGuard'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Save, Plus, Trash2, GripVertical } from 'lucide-react'
import type { FormField, FormTemplate, FormSchema } from '@types/form'

const FIELD_TYPES = [
  { value: 'text', label: 'Text' }, { value: 'number', label: 'Number' }, { value: 'date', label: 'Date' },
  { value: 'select', label: 'Dropdown' }, { value: 'multiselect', label: 'Multi-Select' }, { value: 'textarea', label: 'Text Area' },
]

export const FormBuilderPage: React.FC = () => {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [requiredPermission, setRequiredPermission] = useState('forms:read')
  const [fields, setFields] = useState<FormField[]>([])
  const [error, setError] = useState('')

  const addField = () => {
    const newField: FormField = { id: crypto.randomUUID().slice(0, 8), name: 'New Field', key: `field_${fields.length + 1}`, type: 'text', required: false, order: fields.length }
    setFields([...fields, newField])
  }
  const updateField = (index: number, updates: Partial<FormField>) => { const updated = [...fields]; updated[index] = { ...updated[index], ...updates }; setFields(updated) }
  const removeField = (index: number) => { setFields(fields.filter((_, i) => i !== index)) }

  const handleSave = async () => {
    if (!name || !code) { setError('Name and code are required'); return }
    if (fields.length === 0) { setError('At least one field is required'); return }
    const template: Partial<FormTemplate> = { name, code, description, requiredPermission, schema: { fields }, uiConfig: { layout: 'vertical' } }
    console.log('Saving template:', template)
    navigate('/forms')
  }

  return (
    <PermissionGuard requiredPermission="forms:admin" fallback={
      <div className="tactical-card text-center py-12"><AlertTriangle size={32} className="text-tactical-alert mx-auto mb-3" /><p className="text-sm text-gray-400">You do not have permission to access the form builder.</p></div>
    }>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-xl font-bold text-white">Form Builder</h1><p className="text-xs text-gray-500 mt-1">Create dynamic form templates without code changes</p></div>
          <button onClick={handleSave} className="tactical-btn-primary flex items-center gap-2"><Save size={14} />Save Template</button>
        </div>
        {error && <div className="bg-tactical-alert/10 border border-tactical-alert/50 rounded-lg p-3 flex items-center gap-2"><AlertTriangle size={14} className="text-tactical-alert" /><span className="text-xs text-tactical-alert">{error}</span></div>}
        <div className="grid grid-cols-3 gap-4">
          <div className="tactical-card"><label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Template Name</label><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Deployment Intake" className="tactical-input w-full" /></div>
          <div className="tactical-card"><label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Code</label><input value={code} onChange={(e) => setCode(e.target.value.toLowerCase().replace(/\s+/g, '-'))} placeholder="e.g., deployment-intake" className="tactical-input w-full" /></div>
          <div className="tactical-card"><label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Required Permission</label><select value={requiredPermission} onChange={(e) => setRequiredPermission(e.target.value)} className="tactical-input w-full"><option value="forms:read">forms:read</option><option value="deployments:read">deployments:read</option><option value="personnel:read">personnel:read</option></select></div>
        </div>
        <div className="tactical-card"><label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5">Description</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the purpose of this form..." rows={2} className="tactical-input w-full resize-none" /></div>
        <div className="space-y-3">
          <div className="flex items-center justify-between"><h3 className="text-sm font-bold text-white">Fields ({fields.length})</h3><button onClick={addField} className="tactical-btn-ghost flex items-center gap-2"><Plus size={14} />Add Field</button></div>
          {fields.map((field, index) => (
            <div key={field.id} className="tactical-card space-y-3">
              <div className="flex items-center gap-2 mb-2"><GripVertical size={14} className="text-gray-600 cursor-move" /><span className="text-xs font-bold text-tactical-gold">Field {index + 1}</span><button onClick={() => removeField(index)} className="ml-auto p-1 text-gray-500 hover:text-tactical-alert transition-colors"><Trash2 size={14} /></button></div>
              <div className="grid grid-cols-4 gap-3">
                <div><label className="text-[10px] text-gray-500 uppercase">Label</label><input value={field.name} onChange={(e) => updateField(index, { name: e.target.value })} className="tactical-input w-full mt-1" /></div>
                <div><label className="text-[10px] text-gray-500 uppercase">Key</label><input value={field.key} onChange={(e) => updateField(index, { key: e.target.value })} className="tactical-input w-full mt-1" /></div>
                <div><label className="text-[10px] text-gray-500 uppercase">Type</label><select value={field.type} onChange={(e) => updateField(index, { type: e.target.value as FormField['type'] })} className="tactical-input w-full mt-1">{FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
                <div className="flex items-end"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={field.required} onChange={(e) => updateField(index, { required: e.target.checked })} className="accent-tactical-gold" /><span className="text-xs text-gray-400">Required</span></label></div>
              </div>
              {(field.type === 'select' || field.type === 'multiselect') && (
                <div><label className="text-[10px] text-gray-500 uppercase">Options (comma-separated)</label><input placeholder="Option 1, Option 2, Option 3" onChange={(e) => { const options = e.target.value.split(',').map((opt) => ({ label: opt.trim(), value: opt.trim().toLowerCase().replace(/\s+/g, '-') })); updateField(index, { options }) }} className="tactical-input w-full mt-1" /></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </PermissionGuard>
  )
}
