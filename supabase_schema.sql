
-- Banco de dados do Portal do Técnico
create extension if not exists pgcrypto;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  documento text,
  anydesk text,
  alias text,
  status text not null default 'Ativo',
  created_at timestamptz not null default now()
);

create table if not exists public.chamados (
  id uuid primary key default gen_random_uuid(),
  cliente text not null,
  assunto text not null,
  prioridade text not null default 'Normal',
  status text not null default 'Aberto',
  data date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.certificados (
  id uuid primary key default gen_random_uuid(),
  cliente text not null,
  tipo text not null,
  validade date,
  status text not null default 'Válido',
  created_at timestamptz not null default now()
);

alter table public.clients enable row level security;
alter table public.chamados enable row level security;
alter table public.certificados enable row level security;

-- Para começar, usuários autenticados podem acessar os dados.
create policy "authenticated clients select" on public.clients for select to authenticated using (true);
create policy "authenticated clients insert" on public.clients for insert to authenticated with check (true);
create policy "authenticated clients update" on public.clients for update to authenticated using (true) with check (true);
create policy "authenticated clients delete" on public.clients for delete to authenticated using (true);

create policy "authenticated chamados select" on public.chamados for select to authenticated using (true);
create policy "authenticated chamados insert" on public.chamados for insert to authenticated with check (true);
create policy "authenticated chamados update" on public.chamados for update to authenticated using (true) with check (true);
create policy "authenticated chamados delete" on public.chamados for delete to authenticated using (true);

create policy "authenticated certificados select" on public.certificados for select to authenticated using (true);
create policy "authenticated certificados insert" on public.certificados for insert to authenticated with check (true);
create policy "authenticated certificados update" on public.certificados for update to authenticated using (true) with check (true);
create policy "authenticated certificados delete" on public.certificados for delete to authenticated using (true);

-- Dados iniciais opcionais
insert into public.clients (nome, documento, anydesk, alias, status)
select 'PARAÍSO NÁCILA TEIXEIRA','Cliente 001','496168699','servidor','Ativo'
where not exists (select 1 from public.clients where anydesk='496168699');

insert into public.clients (nome, documento, anydesk, alias, status)
select 'FREITAS & ALINY TEIXEIRA DE FREITAS','Cliente 002','1696384846','servidor','Ativo'
where not exists (select 1 from public.clients where anydesk='1696384846');
