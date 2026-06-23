export interface FormTemplate {
  id: string; code: string; name: string; description?: string
  schema: FormSchema; uiConfig: UiConfig
  requiredPermission: string; submitPermission?: string
  isActive: boolean; version: number; createdAt: string; updatedAt?: string; fieldCount?: number
}

export interface FormSchema { fields: FormField[] }

export interface FormField {
  id: string; name: string; key: string
  type: 'text' | 'number' | 'date' | 'select' | 'multiselect' | 'textarea' | 'file' | 'signature' | 'geo'
  required: boolean; placeholder?: string; defaultValue?: string
  options?: FieldOption[]; validation?: FieldValidation; visibility?: FieldVisibility
  helpText?: string; order: number; section?: string
}

export interface FieldOption { label: string; value: string; color?: string }

export interface FieldValidation { minLength?: number; maxLength?: number; minValue?: number; maxValue?: number; pattern?: string; patternMessage?: string }

export interface FieldVisibility { dependsOn: string; operator: 'equals' | 'not_equals' | 'contains' | 'greater_than'; value: string | number | boolean }

export interface UiConfig { layout: 'vertical' | 'horizontal' | 'grid' | 'tabs' | 'wizard'; columns?: number; theme?: string; showProgressBar?: boolean; sections?: string[]; sectionConfig?: Record<string, SectionConfig> }

export interface SectionConfig { title?: string; description?: string; icon?: string; collapsed?: boolean }

export interface FormSubmission {
  id: string; formTemplateId: string; templateVersion: number
  data: Record<string, unknown>
  status: 'Draft' | 'Pending' | 'UnderReview' | 'Approved' | 'Rejected' | 'Archived'
  submittedBy?: string; assignedTo?: string; reviewNotes?: string
  createdAt: string; updatedAt?: string; submittedAt?: string; reviewedAt?: string
}
