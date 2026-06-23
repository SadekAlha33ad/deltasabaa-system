-- Delta Sabaa Zero-Trust Permission Matrix Seed

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS role_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    resource_scope VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(role_id, permission_id, resource_scope)
);

INSERT INTO permissions (code, description) VALUES
    ('deployments:read', 'View deployment operations and status'),
    ('deployments:modify', 'Create, update, and cancel deployments'),
    ('weapons:read', 'View weapons inventory and assignments'),
    ('weapons:dispatch', 'Dispatch tactical equipment to operations'),
    ('personnel:read', 'View personnel records and assignments'),
    ('personnel:modify', 'Manage personnel assignments and status'),
    ('contracts:read', 'View client contracts and agreements'),
    ('contracts:modify', 'Manage contract terms and approvals'),
    ('reports:generate', 'Generate operational and financial reports'),
    ('admin:system', 'Full system administration access'),
    ('forms:read', 'View and submit dynamic forms'),
    ('forms:admin', 'Create and manage form templates'),
    ('forms:review', 'Review and approve form submissions')
ON CONFLICT (code) DO NOTHING;

INSERT INTO roles (name) VALUES
    ('System Administrator'), ('Operations Manager'), ('Field Commander'),
    ('Security Officer'), ('Logistics Coordinator'), ('Analyst')
ON CONFLICT (name) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p WHERE r.name = 'System Administrator'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN (
    'deployments:read', 'deployments:modify', 'personnel:read', 'personnel:modify',
    'contracts:read', 'contracts:modify', 'reports:generate', 'forms:read', 'forms:review'
) WHERE r.name = 'Operations Manager' ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN (
    'deployments:read', 'deployments:modify', 'weapons:read', 'weapons:dispatch', 'personnel:read', 'forms:read'
) WHERE r.name = 'Field Commander' ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN (
    'deployments:read', 'weapons:read', 'weapons:dispatch', 'personnel:read', 'personnel:modify', 'forms:read'
) WHERE r.name = 'Security Officer' ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN (
    'deployments:read', 'weapons:read', 'contracts:read', 'contracts:modify', 'reports:generate', 'forms:read', 'forms:admin'
) WHERE r.name = 'Logistics Coordinator' ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN (
    'deployments:read', 'weapons:read', 'personnel:read', 'contracts:read', 'reports:generate', 'forms:read'
) WHERE r.name = 'Analyst' ON CONFLICT DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_role_permissions_role_id ON role_permissions(role_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id ON role_permissions(permission_id);
CREATE INDEX IF NOT EXISTS idx_permissions_code ON permissions(code);
CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(name);
