PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  saram TEXT NOT NULL,
  war_name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  email TEXT,
  extension TEXT,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'INACTIVE')) DEFAULT 'ACTIVE',
  must_change_password INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE roles (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  is_temporary INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE user_roles (
  user_id TEXT NOT NULL REFERENCES users(id),
  role_code TEXT NOT NULL REFERENCES roles(code),
  PRIMARY KEY (user_id, role_code)
);

CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'CLOSED')) DEFAULT 'ACTIVE',
  manager_user_id TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  closed_at TEXT,
  created_by_user_id TEXT NOT NULL REFERENCES users(id)
);

CREATE TABLE project_memberships (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  role_code TEXT NOT NULL REFERENCES roles(code),
  scope_type TEXT,
  scope_id TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (project_id, user_id, role_code, scope_type, scope_id)
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE audit_events (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id),
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  operation TEXT NOT NULL,
  previous_data TEXT,
  next_data TEXT,
  occurred_at TEXT NOT NULL,
  previous_hash TEXT,
  event_hash TEXT NOT NULL
);

CREATE INDEX idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX idx_projects_manager ON projects(manager_user_id);
CREATE INDEX idx_memberships_project ON project_memberships(project_id);
CREATE INDEX idx_audit_entity ON audit_events(entity_type, entity_id, occurred_at);

CREATE TRIGGER prevent_audit_update
BEFORE UPDATE ON audit_events
BEGIN
  SELECT RAISE(ABORT, 'Audit events are append-only');
END;

CREATE TRIGGER prevent_audit_delete
BEFORE DELETE ON audit_events
BEGIN
  SELECT RAISE(ABORT, 'Audit events are append-only');
END;

INSERT INTO roles (code, name, is_temporary) VALUES
  ('MASTER', 'Master', 1),
  ('ADMIN', 'Administrador', 0),
  ('AUDITOR', 'Auditor', 0),
  ('MANAGER', 'Gerente', 0),
  ('DEPUTY_MANAGER', 'Gerente adjunto', 0),
  ('THEMATIC_MANAGER', 'Gerente tematico', 0),
  ('INSPECTOR', 'Fiscal', 0),
  ('COLLABORATOR', 'Colaborador', 0);

