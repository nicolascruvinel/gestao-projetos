INSERT INTO roles (code, name, is_temporary) VALUES ('STANDARD', 'Padrao', 0);

INSERT OR IGNORE INTO user_roles (user_id, role_code)
SELECT user_id, 'STANDARD' FROM user_roles
WHERE role_code IN ('MANAGER', 'DEPUTY_MANAGER', 'THEMATIC_MANAGER', 'INSPECTOR', 'COLLABORATOR');

DELETE FROM user_roles
WHERE role_code IN ('MANAGER', 'DEPUTY_MANAGER', 'THEMATIC_MANAGER', 'INSPECTOR', 'COLLABORATOR');

CREATE TABLE project_themes (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  name TEXT NOT NULL,
  manager_user_id TEXT NOT NULL REFERENCES users(id),
  alternate_user_id TEXT REFERENCES users(id),
  created_at TEXT NOT NULL,
  UNIQUE (project_id, name),
  CHECK (alternate_user_id IS NULL OR alternate_user_id <> manager_user_id)
);

CREATE INDEX idx_project_themes_project ON project_themes(project_id);
CREATE UNIQUE INDEX idx_project_one_manager ON project_memberships(project_id) WHERE role_code = 'MANAGER';
