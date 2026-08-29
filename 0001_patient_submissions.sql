-- Table storing each risk-assessment run, tied to the requesting user.
create table if not exists public.patient_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  patient_name text,
  age integer,
  sex text,
  ejection_fraction numeric,
  serum_creatinine numeric,
  serum_sodium numeric,
  platelets numeric,
  creatinine_phosphokinase numeric,
  high_blood_pressure boolean default false,
  diabetes boolean default false,
  anaemia boolean default false,
  smoking boolean default false,
  medicines text,
  mortality_risk numeric not null,
  risk_level text not null,
  recommendations text,
  created_at timestamptz not null default now()
);

alter table public.patient_submissions enable row level security;

create policy "Users can view their own submissions"
  on public.patient_submissions for select
  using (auth.uid() = user_id);

create policy "Users can insert their own submissions"
  on public.patient_submissions for insert
  with check (auth.uid() = user_id);
