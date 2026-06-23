-- Dynamic Form Builder Seed Data

CREATE TABLE IF NOT EXISTS form_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    schema JSONB NOT NULL DEFAULT '{"fields": []}',
    ui_config JSONB NOT NULL DEFAULT '{"layout": "vertical"}',
    required_permission VARCHAR(100) NOT NULL DEFAULT 'forms:read',
    submit_permission VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    version INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ,
    created_by VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS form_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_template_id UUID NOT NULL REFERENCES form_templates(id),
    template_version INTEGER NOT NULL,
    data JSONB NOT NULL DEFAULT '{}',
    status VARCHAR(50) DEFAULT 'Pending',
    submitted_by VARCHAR(100),
    assigned_to VARCHAR(100),
    review_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ,
    submitted_at TIMESTAMPTZ,
    reviewed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_form_templates_schema ON form_templates USING gin(schema);
CREATE INDEX IF NOT EXISTS idx_form_submissions_data ON form_submissions USING gin(data);
CREATE INDEX IF NOT EXISTS idx_form_submissions_status ON form_submissions(status);
CREATE INDEX IF NOT EXISTS idx_form_submissions_template ON form_submissions(form_template_id);

INSERT INTO form_templates (code, name, description, schema, ui_config, required_permission, submit_permission, created_by) VALUES
('deployment-intake', 'Field Deployment Intake', 'Initial assessment and deployment request form for field operations',
'{"fields": [
    {"id": "f1", "name": "Operation Name", "key": "operation_name", "type": "text", "required": true, "placeholder": "e.g., Operation Desert Shield", "order": 0, "section": "Operation Details"},
    {"id": "f2", "name": "Target Hub", "key": "target_hub", "type": "select", "required": true, "options": [{"label": "Marib Sector", "value": "marib", "color": "#B89452"}, {"label": "Aden Port", "value": "aden", "color": "#3B6A9E"}, {"label": "Sanaa Corridor", "value": "sanaa", "color": "#DC2626"}, {"label": "Taiz Checkpoint", "value": "taiz", "color": "#10B981"}], "order": 1, "section": "Operation Details"},
    {"id": "f3", "name": "Risk Level", "key": "risk_level", "type": "select", "required": true, "options": [{"label": "Low", "value": "low"}, {"label": "Medium", "value": "medium"}, {"label": "High", "value": "high"}, {"label": "Critical", "value": "critical"}], "order": 2, "section": "Risk Assessment"},
    {"id": "f4", "name": "Personnel Count", "key": "personnel_count", "type": "number", "required": true, "validation": {"minValue": 1, "maxValue": 100}, "order": 3, "section": "Resource Allocation"},
    {"id": "f5", "name": "Equipment Required", "key": "equipment", "type": "multiselect", "required": false, "options": [{"label": "Armored Vehicles", "value": "armored_vehicles"}, {"label": "Communications Kit", "value": "comms"}, {"label": "Medical Supplies", "value": "medical"}, {"label": "Night Vision", "value": "nvg"}, {"label": "Drone Support", "value": "drone"}], "order": 4, "section": "Resource Allocation"},
    {"id": "f6", "name": "Mission Brief", "key": "mission_brief", "type": "textarea", "required": true, "placeholder": "Provide detailed mission objectives and constraints...", "validation": {"minLength": 50, "maxLength": 2000}, "order": 5, "section": "Mission Details"},
    {"id": "f7", "name": "Estimated Duration (Days)", "key": "duration_days", "type": "number", "required": true, "validation": {"minValue": 1, "maxValue": 365}, "order": 6, "section": "Mission Details"},
    {"id": "f8", "name": "Requires UN Coordination", "key": "un_coordination", "type": "select", "required": true, "options": [{"label": "Yes", "value": "yes"}, {"label": "No", "value": "no"}], "order": 7, "section": "Coordination"},
    {"id": "f9", "name": "UN Agency Contact", "key": "un_contact", "type": "text", "required": false, "placeholder": "Name and contact of UN liaison officer", "visibility": {"dependsOn": "un_coordination", "operator": "equals", "value": "yes"}, "order": 8, "section": "Coordination"}
]}',
'{"layout": "vertical", "theme": "tactical", "sections": ["Operation Details", "Risk Assessment", "Resource Allocation", "Mission Details", "Coordination"], "sectionConfig": {"Operation Details": {"icon": "MapPin", "description": "Basic operation identification"}, "Risk Assessment": {"icon": "AlertTriangle", "description": "Threat level evaluation"}, "Resource Allocation": {"icon": "Users", "description": "Personnel and equipment needs"}, "Mission Details": {"icon": "FileText", "description": "Operational parameters"}, "Coordination": {"icon": "Shield", "description": "External agency requirements"}}}',
'forms:read', 'deployments:modify', 'system')
ON CONFLICT (code) DO NOTHING;

INSERT INTO form_templates (code, name, description, schema, ui_config, required_permission, submit_permission, created_by) VALUES
('personnel-onboarding', 'Personnel Onboarding', 'New team member registration and clearance form',
'{"fields": [
    {"id": "p1", "name": "Full Name", "key": "full_name", "type": "text", "required": true, "placeholder": "As shown on official ID", "order": 0, "section": "Identity"},
    {"id": "p2", "name": "National ID / Passport", "key": "id_number", "type": "text", "required": true, "validation": {"minLength": 5, "maxLength": 50}, "order": 1, "section": "Identity"},
    {"id": "p3", "name": "Date of Birth", "key": "dob", "type": "date", "required": true, "order": 2, "section": "Identity"},
    {"id": "p4", "name": "Role Assignment", "key": "role", "type": "select", "required": true, "options": [{"label": "Field Agent", "value": "field_agent"}, {"label": "Security Officer", "value": "security_officer"}, {"label": "Logistics Coordinator", "value": "logistics"}, {"label": "Medical Officer", "value": "medical"}, {"label": "Communications Specialist", "value": "comms"}], "order": 3, "section": "Assignment"},
    {"id": "p5", "name": "Clearance Level", "key": "clearance", "type": "select", "required": true, "options": [{"label": "Level 1 - Basic", "value": "l1"}, {"label": "Level 2 - Standard", "value": "l2"}, {"label": "Level 3 - Sensitive", "value": "l3"}, {"label": "Level 4 - Critical", "value": "l4"}], "order": 4, "section": "Assignment"},
    {"id": "p6", "name": "Emergency Contact", "key": "emergency_contact", "type": "text", "required": true, "placeholder": "Name and phone number", "order": 5, "section": "Emergency"},
    {"id": "p7", "name": "Medical Notes", "key": "medical_notes", "type": "textarea", "required": false, "placeholder": "Allergies, conditions, blood type...", "order": 6, "section": "Emergency"}
]}',
'{"layout": "vertical", "theme": "tactical", "sections": ["Identity", "Assignment", "Emergency"]}',
'forms:read', 'personnel:modify', 'system')
ON CONFLICT (code) DO NOTHING;

INSERT INTO form_submissions (form_template_id, template_version, data, status, submitted_by, created_at)
SELECT ft.id, ft.version,
'{"operation_name": "Operation Desert Shield", "target_hub": "marib", "risk_level": "high", "personnel_count": 12, "equipment": ["armored_vehicles", "comms", "medical"], "mission_brief": "Secure supply route between Marib and Sanaa. Coordinate with local authorities. Duration: 14 days.", "duration_days": 14, "un_coordination": "yes", "un_contact": "Sarah Chen - UN OCHA Yemen"}'::jsonb,
'Pending', 'Field Commander Al-Hadi', NOW()
FROM form_templates ft WHERE ft.code = 'deployment-intake'
ON CONFLICT DO NOTHING;
