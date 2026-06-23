import React, { useState, useCallback, useMemo } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@lib/api'
import type { FormTemplate, FormField, FieldOption } from '@types/form'
import { AlertTriangle, Check, Loader2 } from 'lucide-react'

interface DynamicFormProps { template: FormTemplate; onSuccess?: (data: unknown) => void; onCancel?: () => void }

export const DynamicForm: React.FC<DynamicFormProps> = ({ template, onSuccess, onCancel }) => {
  const [submitError, setSubmitError] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const zodSchema = useMemo(() => {
    const shape: Record<string, z.ZodTypeAny> = {}
    template.schema.fields.forEach((field) => {
      let validator: z.ZodTypeAny
      switch (field.type) {
        case 'number':
          validator = z.coerce.number()
          if (field.validation?.minValue != null) validator = (validator as z.ZodNumber).min(field.validation.minValue)
          if (field.validation?.maxValue != null) validator = (validator as z.ZodNumber).max(field.validation.maxValue)
          break
        case 'date': validator = z.coerce.date(); break
        case 'multiselect': validator = z.array(z.string()); break
        default:
          validator = z.string()
          if (field.validation?.minLength != null) validator = (validator as z.ZodString).min(field.validation.minLength)
          if (field.validation?.maxLength != null) validator = (validator as z.ZodString).max(field.validation.maxLength)
          if (field.validation?.pattern) validator = (validator as z.ZodString).regex(new RegExp(field.validation.pattern), field.validation.patternMessage || 'Invalid format')
      }
      if (!field.required) validator = validator.optional()
      else validator = validator.refine((val) => val !== undefined && val !== '' && val !== null, { message: `${field.name} is required` })
      shape[field.key] = validator
    })
    return z.object(shape)
  }, [template])

  const defaultValues = useMemo(() => {
    const values: Record<string, unknown> = {}
    template.schema.fields.forEach((field) => {
      if (field.defaultValue != null) values[field.key] = field.defaultValue
      else if (field.type === 'multiselect') values[field.key] = []
      else values[field.key] = ''
    })
    return values
  }, [template])

  const { control, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(zodSchema), defaultValues,
  })
  const watchedValues = watch()

  const isFieldVisible = useCallback((field: FormField): boolean => {
    if (!field.visibility) return true
    const { dependsOn, operator, value } = field.visibility
    const watchedValue = watchedValues[dependsOn]
    switch (operator) {
      case 'equals': return watchedValue === value
      case 'not_equals': return watchedValue !== value
      case 'contains': return String(watchedValue).includes(String(value))
      case 'greater_than': return Number(watchedValue) > Number(value)
      default: return true
    }
  }, [watchedValues])

  const submitMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => api.post(`/formsubmissions/${template.code}`, data),
    onSuccess: (response) => { queryClient.invalidateQueries({ queryKey: ['submissions'] }); onSuccess?.(response.data) },
    onError: (error: Error) => { setSubmitError(error.message || 'Submission failed') },
  })

  const onSubmit = handleSubmit((data) => { setSubmitError(null); submitMutation.mutate(data) })

  const renderField = (field: FormField) => {
    if (!isFieldVisible(field)) return null
    const error = errors[field.key]?.message as string | undefined
    return (
      <div key={field.id} className="space-y-1.5">
        <label className="block text-xs font-medium text-gray-300 uppercase tracking-wider">
          {field.name}{field.required && <span className="text-tactical-alert ml-1">*</span>}
        </label>
        {field.helpText && <p className="text-[10px] text-gray-500">{field.helpText}</p>}
        <Controller name={field.key} control={control} render={({ field: { onChange, value } }) => {
          switch (field.type) {
            case 'textarea': return <textarea value={value as string} onChange={onChange} placeholder={field.placeholder} rows={4} className="tactical-input w-full resize-none" />
            case 'select': return (
              <select value={value as string} onChange={onChange} className="tactical-input w-full">
                <option value="">Select...</option>
                {field.options?.map((opt: FieldOption) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>)
            case 'multiselect': return (
              <div className="space-y-2">
                {field.options?.map((opt: FieldOption) => {
                  const selected = (value as string[]) || []
                  const isSelected = selected.includes(opt.value)
                  return (
                    <label key={opt.value} className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${isSelected ? 'bg-tactical-gold/20 border border-tactical-gold/50' : 'bg-tactical-900 border border-tactical-700'}`}>
                      <input type="checkbox" checked={isSelected} onChange={() => { const newValue = isSelected ? selected.filter((v) => v !== opt.value) : [...selected, opt.value]; onChange(newValue) }} className="accent-tactical-gold" />
                      <span className="text-xs">{opt.label}</span>
                    </label>)
                })}
              </div>)
            case 'number': return <input type="number" value={value as number} onChange={(e) => onChange(e.target.valueAsNumber)} placeholder={field.placeholder} className="tactical-input w-full" />
            case 'date': return <input type="date" value={value ? (value as Date).toISOString().split('T')[0] : ''} onChange={(e) => onChange(new Date(e.target.value))} className="tactical-input w-full" />
            default: return <input type="text" value={value as string} onChange={onChange} placeholder={field.placeholder} className="tactical-input w-full" />
          }
        }} />
        {error && <p className="text-[10px] text-tactical-alert flex items-center gap-1"><AlertTriangle size={10} />{error}</p>}
      </div>
    )
  }

  const sections = useMemo(() => {
    const sectionMap = new Map<string, FormField[]>()
    const ungrouped: FormField[] = []
    template.schema.fields.forEach((field) => {
      if (field.section) { if (!sectionMap.has(field.section)) sectionMap.set(field.section, []); sectionMap.get(field.section)!.push(field) }
      else ungrouped.push(field)
    })
    return { sections: sectionMap, ungrouped }
  }, [template])

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">{template.name}</h2>
          {template.description && <p className="text-xs text-gray-400 mt-1">{template.description}</p>}
        </div>
        <span className="text-[10px] text-gray-500 bg-tactical-900 px-2 py-1 rounded">v{template.version}</span>
      </div>
      {submitError && (
        <div className="bg-tactical-alert/10 border border-tactical-alert/50 rounded-lg p-3 flex items-center gap-2">
          <AlertTriangle size={14} className="text-tactical-alert" /><span className="text-xs text-tactical-alert">{submitError}</span>
        </div>)}
      {sections.ungrouped.length > 0 && <div className="space-y-4">{sections.ungrouped.map(renderField)}</div>}
      {Array.from(sections.sections.entries()).map(([sectionName, fields]) => (
        <div key={sectionName} className="tactical-card space-y-4">
          <h3 className="text-sm font-bold text-tactical-gold uppercase tracking-wider border-b border-tactical-700 pb-2">{sectionName}</h3>
          {fields.map(renderField)}
        </div>
      ))}
      <div className="flex gap-3 pt-4 border-t border-tactical-700">
        <button type="submit" disabled={isSubmitting || submitMutation.isPending} className="tactical-btn-primary flex items-center gap-2">
          {submitMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}Submit
        </button>
        {onCancel && <button type="button" onClick={onCancel} className="tactical-btn-ghost">Cancel</button>}
      </div>
    </form>
  )
}
