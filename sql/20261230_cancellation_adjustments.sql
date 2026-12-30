-- Ajuste de cancelamentos por reconferência. Dia gravado nunca é reescrito:
-- cada leitura é uma linha nova; o painel usa a mais recente do mês.
-- posterior_value = cancelou depois da coleta, ainda dentro do bruto.
-- Só ele sai no líquido. Escrita só pela chave secreta (sincronizador no Mac).
create table if not exists public.moises_cancellation_adjustments (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.moises_workspaces(id) on delete cascade,
  operation text not null,
  month date not null,
  period_start date not null,
  period_end date not null,
  read_at timestamptz not null,
  gross_sales numeric(14,2) not null check (gross_sales >= 0),
  gross_orders integer,
  cancelled_orders integer not null check (cancelled_orders >= 0),
  cancelled_value numeric(14,2) not null check (cancelled_value >= 0),
  posterior_value numeric(14,2) not null check (posterior_value >= 0),
  whatsapp_orders integer not null default 0 check (whatsapp_orders >= 0),
  presencial_orders integer not null default 0 check (presencial_orders >= 0),
  no_origin_orders integer not null default 0 check (no_origin_orders >= 0),
  note text,
  source text not null default 'gestao_reconferencia',
  created_at timestamptz not null default now(),
  constraint cancel_month_first check (extract(day from month) = 1),
  constraint cancel_period_ok check (period_end >= period_start),
  constraint cancel_posterior_le_total check (posterior_value <= cancelled_value + 1.00),
  constraint cancel_origin_sum check (whatsapp_orders + presencial_orders + no_origin_orders = cancelled_orders),
  unique (workspace_id, month, period_start, period_end, read_at)
);
create index if not exists moises_cancel_adj_month_idx
  on public.moises_cancellation_adjustments (month, operation, read_at desc);
alter table public.moises_cancellation_adjustments enable row level security;
revoke all on public.moises_cancellation_adjustments from anon;
revoke insert, update, delete on public.moises_cancellation_adjustments from authenticated;
grant select on public.moises_cancellation_adjustments to authenticated;
drop policy if exists "Members read cancellation adjustments" on public.moises_cancellation_adjustments;
create policy "Members read cancellation adjustments"
  on public.moises_cancellation_adjustments for select to authenticated
  using (exists (
    select 1 from public.moises_workspace_members m
    where m.workspace_id = moises_cancellation_adjustments.workspace_id
      and m.user_id = (select auth.uid())
      and m.role in ('admin', 'viewer')
  ));
