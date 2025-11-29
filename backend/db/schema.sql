-- Supabase / Postgres schema for contracts

CREATE TABLE IF NOT EXISTS contracts (
  id serial PRIMARY KEY,
  contract_name text NOT NULL,
  vendor text,
  department text,
  value numeric,
  currency text,
  start_date date,
  expiry_date date,
  owner_name text,
  owner_email text,
  key_deliverables text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  reminder_sent boolean DEFAULT false
);

-- Optional table for uploaded files if using Supabase storage
CREATE TABLE IF NOT EXISTS contract_files (
  id serial PRIMARY KEY,
  contract_id int REFERENCES contracts(id) ON DELETE CASCADE,
  file_url text,
  file_name text,
  uploaded_at timestamptz DEFAULT now()
);
