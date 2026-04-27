import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

// SQL to run in Supabase SQL editor to create tables:
export const SCHEMA_SQL = `
-- Leads / Opportunités
create table if not exists leads (
  id uuid default gen_random_uuid() primary key,
  nom text not null,
  entreprise text,
  secteur text,
  valeur numeric default 0,
  etape text default 'nouveau' check (etape in ('nouveau','contacte','qualifie','proposition','negociation','gagne','perdu')),
  temperature text default 'tiede' check (temperature in ('chaud','tiede','froid')),
  vendeur text default 'Émilie',
  notes text,
  prochain_rappel date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Rappels / Activités
create table if not exists rappels (
  id uuid default gen_random_uuid() primary key,
  lead_id uuid references leads(id) on delete cascade,
  titre text not null,
  description text,
  date_rappel date not null,
  vendeur text,
  statut text default 'a_faire' check (statut in ('a_faire','fait','annule')),
  priorite text default 'normale' check (priorite in ('urgente','haute','normale')),
  created_at timestamptz default now()
);

-- Idées de développement clients
create table if not exists idees (
  id uuid default gen_random_uuid() primary key,
  titre text not null,
  description text,
  potentiel text default 'a_valider' check (potentiel in ('fort','moyen','a_valider','strategique')),
  ajoutee_par text,
  statut text default 'active' check (statut in ('active','en_cours','archivee')),
  created_at timestamptz default now()
);

-- Activer Row Level Security (optionnel mais recommandé)
alter table leads enable row level security;
alter table rappels enable row level security;
alter table idees enable row level security;

-- Politique permissive pour commencer (à restreindre plus tard)
create policy "Accès complet" on leads for all using (true);
create policy "Accès complet" on rappels for all using (true);
create policy "Accès complet" on idees for all using (true);
`
