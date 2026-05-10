-- =============================================================================
-- Ryugaku Pay — Database Schema (Postgres / Supabase)
--
-- Notes:
--   * Money amounts are stored as INTEGER in the smallest currency unit.
--     For JPY this is the JPY itself (no minor unit). For other currencies
--     (CNY / USD / etc.) it would be ×100. The MVP only deals in JPY.
--   * `students` is the user-facing table. Auth is plugged in later — for
--     Supabase, link `students.id` to `auth.users.id`.
--   * Foreign keys use ON DELETE RESTRICT to prevent accidental data loss.
-- =============================================================================

create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. schools
-- ----------------------------------------------------------------------------
create table if not exists schools (
  id            uuid primary key default uuid_generate_v4(),
  name_zh       text not null,
  name_ja       text not null,
  name_en       text,
  logo_url      text,
  finance_email text not null,
  finance_phone text,
  wechat_qr     text,
  address       text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. students
-- ----------------------------------------------------------------------------
create table if not exists students (
  id                       uuid primary key default uuid_generate_v4(),
  school_id                uuid not null references schools(id) on delete restrict,
  student_number           text not null,                           -- 学籍番号
  name_zh                  text not null,
  name_ja                  text,
  name_en                  text,
  email                    text not null,
  phone                    text,
  course                   text,
  enrollment_term          text,                                    -- e.g. 2025年4月期
  nationality              text,
  passport_no              text,
  residence_card_no        text,
  address_ja               text,
  emergency_contact_name   text,
  emergency_contact_phone  text,
  avatar_url               text,
  preferred_locale         text not null default 'zh-CN',
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  unique (school_id, student_number)
);

create index if not exists idx_students_email on students(email);

-- ----------------------------------------------------------------------------
-- 3. invoices
-- ----------------------------------------------------------------------------
create type invoice_category as enum (
  'tuition', 'application', 'dormitory', 'textbook', 'other'
);

create type invoice_status as enum (
  'unpaid', 'processing', 'paid', 'overdue', 'cancelled'
);

create table if not exists invoices (
  id                  uuid primary key default uuid_generate_v4(),
  invoice_number      text not null unique,
  school_id           uuid not null references schools(id) on delete restrict,
  student_id          uuid not null references students(id) on delete restrict,
  title               text not null,
  category            invoice_category not null,
  amount              bigint not null check (amount >= 0),
  currency            text not null default 'JPY',
  cny_reference       bigint,
  exchange_rate       numeric(12, 4),     -- JPY per 1 CNY
  exchange_rate_note  text,
  due_date            timestamptz not null,
  issued_at           timestamptz not null default now(),
  status              invoice_status not null default 'unpaid',
  description         text,
  notes               text,
  paid_at             timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists idx_invoices_student on invoices(student_id);
create index if not exists idx_invoices_status on invoices(status);
create index if not exists idx_invoices_due on invoices(due_date);

-- ----------------------------------------------------------------------------
-- 4. invoice_items
-- ----------------------------------------------------------------------------
create table if not exists invoice_items (
  id          uuid primary key default uuid_generate_v4(),
  invoice_id  uuid not null references invoices(id) on delete cascade,
  name        text not null,
  amount      bigint not null check (amount >= 0),
  quantity    integer not null default 1 check (quantity > 0),
  note        text,
  created_at  timestamptz not null default now()
);

create index if not exists idx_invoice_items_invoice on invoice_items(invoice_id);

-- ----------------------------------------------------------------------------
-- 5. payment_methods
--    Catalog of methods this platform supports / plans to support.
-- ----------------------------------------------------------------------------
create type payment_method_code as enum (
  'credit_card', 'jp_bank_transfer', 'alipay', 'wechat_pay',
  'unionpay', 'overseas_remittance', 'konbini'
);

create table if not exists payment_methods (
  id            uuid primary key default uuid_generate_v4(),
  code          payment_method_code not null unique,
  name_zh       text not null,
  name_ja       text,
  name_en       text,
  description   text,
  fee_note_zh   text,
  estimated_time text,
  enabled       boolean not null default true,
  badge         text,
  display_order integer not null default 0,
  created_at    timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. payments
-- ----------------------------------------------------------------------------
create type payment_status as enum (
  'pending',
  'processing',
  'succeeded',
  'failed',
  'awaiting_school_confirmation',
  'refunded'
);

create table if not exists payments (
  id                       uuid primary key default uuid_generate_v4(),
  payment_number           text not null unique,
  invoice_id               uuid not null references invoices(id) on delete restrict,
  student_id               uuid not null references students(id) on delete restrict,
  amount                   bigint not null check (amount >= 0),
  currency                 text not null default 'JPY',
  method                   payment_method_code not null,
  status                   payment_status not null default 'pending',
  provider_name            text not null,                              -- mock | stripe | gmo | sb_payment | alipay | wechat_pay
  provider_session_id      text,
  provider_transaction_id  text,
  failure_reason           text,
  metadata                 jsonb not null default '{}'::jsonb,
  created_at               timestamptz not null default now(),
  completed_at             timestamptz,
  updated_at               timestamptz not null default now()
);

create index if not exists idx_payments_invoice on payments(invoice_id);
create index if not exists idx_payments_student on payments(student_id);
create index if not exists idx_payments_status on payments(status);
create unique index if not exists uniq_payments_provider_session
  on payments(provider_name, provider_session_id)
  where provider_session_id is not null;

-- ----------------------------------------------------------------------------
-- 7. receipts
-- ----------------------------------------------------------------------------
create table if not exists receipts (
  id              uuid primary key default uuid_generate_v4(),
  receipt_number  text not null unique,
  payment_id      uuid not null unique references payments(id) on delete restrict,
  invoice_id      uuid not null references invoices(id) on delete restrict,
  student_id      uuid not null references students(id) on delete restrict,
  school_id       uuid not null references schools(id) on delete restrict,
  amount          bigint not null check (amount >= 0),
  currency        text not null default 'JPY',
  method          payment_method_code not null,
  paid_at         timestamptz not null,
  items           jsonb not null default '[]'::jsonb, -- [{name, amount}]
  remark          text,
  pdf_url         text,
  created_at      timestamptz not null default now()
);

create index if not exists idx_receipts_student on receipts(student_id);

-- ----------------------------------------------------------------------------
-- 8. notifications
-- ----------------------------------------------------------------------------
create type notification_type as enum (
  'new_invoice',
  'payment_reminder',
  'overdue',
  'payment_succeeded',
  'school_notice'
);

create table if not exists notifications (
  id          uuid primary key default uuid_generate_v4(),
  student_id  uuid not null references students(id) on delete cascade,
  type        notification_type not null,
  title       text not null,
  body        text not null,
  invoice_id  uuid references invoices(id) on delete set null,
  payment_id  uuid references payments(id) on delete set null,
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists idx_notifications_student_unread
  on notifications(student_id) where read = false;

-- ----------------------------------------------------------------------------
-- 9. support_tickets
-- ----------------------------------------------------------------------------
create type ticket_status as enum ('open', 'in_progress', 'resolved');

create table if not exists support_tickets (
  id          uuid primary key default uuid_generate_v4(),
  student_id  uuid not null references students(id) on delete cascade,
  school_id   uuid not null references schools(id) on delete restrict,
  subject     text not null,
  body        text not null,
  status      ticket_status not null default 'open',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists idx_support_tickets_student on support_tickets(student_id);
create index if not exists idx_support_tickets_status on support_tickets(status);

-- ----------------------------------------------------------------------------
-- updated_at trigger helper
-- ----------------------------------------------------------------------------
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare
  t text;
begin
  for t in select unnest(array[
    'schools', 'students', 'invoices', 'payments', 'support_tickets'
  ]) loop
    execute format(
      'drop trigger if exists trg_%1$s_updated_at on %1$s;
       create trigger trg_%1$s_updated_at before update on %1$s
       for each row execute function set_updated_at();',
      t
    );
  end loop;
end$$;
