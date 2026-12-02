ALTER TABLE projects ADD COLUMN description TEXT;

CREATE TABLE contracts (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id),
  number TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('CONTRACT', 'OFFSET_AGREEMENT')),
  type TEXT NOT NULL CHECK (type IN ('EXPENSE', 'REVENUE', 'OFFSET')),
  signed_at TEXT NOT NULL,
  amount TEXT NOT NULL,
  currency TEXT NOT NULL CHECK (currency IN ('BRL', 'USD', 'EUR', 'SEK', 'GBP')),
  object TEXT,
  observations TEXT,
  created_at TEXT NOT NULL,
  created_by_user_id TEXT NOT NULL REFERENCES users(id),
  CHECK ((category = 'CONTRACT' AND type IN ('EXPENSE', 'REVENUE')) OR (category = 'OFFSET_AGREEMENT' AND type = 'OFFSET')),
  UNIQUE (category, number)
);

CREATE TABLE contract_inspectors (
  contract_id TEXT NOT NULL REFERENCES contracts(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL,
  PRIMARY KEY (contract_id, user_id)
);

CREATE INDEX idx_contracts_project ON contracts(project_id);
CREATE INDEX idx_contract_inspectors_user ON contract_inspectors(user_id);
