-- GradStudio PA#4 PostgreSQL 17 Schema (M0/M2 draft for team confirmation)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('customer', 'admin', 'staff', 'superadmin')),
  password_hash TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  jti TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions (user_id);

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  weekday_open TEXT NOT NULL,
  weekday_close TEXT NOT NULL,
  weekend_open TEXT NOT NULL,
  weekend_close TEXT NOT NULL,
  reminder_hours_before INTEGER NOT NULL CHECK (reminder_hours_before BETWEEN 1 AND 168),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS staff_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  skill TEXT NOT NULL CHECK (skill IN ('makeup', 'photo'))
);

CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  from_price INTEGER NOT NULL CHECK (from_price >= 0),
  price_unit TEXT,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  shoot_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  duration_hours NUMERIC(4, 1) NOT NULL CHECK (duration_hours > 0),
  edited_photos INTEGER NOT NULL CHECK (edited_photos > 0),
  price INTEGER NOT NULL CHECK (price >= 0),
  includes_makeup BOOLEAN NOT NULL DEFAULT FALSE,
  includes JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS extras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  note TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portfolio (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  image_url TEXT NOT NULL,
  alt TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  author_name TEXT NOT NULL,
  initials TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT NOT NULL,
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  review_date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  topic TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('unanswered', 'consulting', 'scheduled', 'done')),
  accepted_proposal_id TEXT,
  booking_lock_reason TEXT,
  last_message_text TEXT NOT NULL DEFAULT '',
  last_message_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_customer_id ON conversations (customer_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations (status);

CREATE TABLE IF NOT EXISTS proposals (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'declined', 'superseded')),
  shoot_date DATE NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  superseded_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_proposals_conversation_id ON proposals (conversation_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_conversations_accepted_proposal'
  ) THEN
    ALTER TABLE conversations
      ADD CONSTRAINT fk_conversations_accepted_proposal
      FOREIGN KEY (accepted_proposal_id) REFERENCES proposals(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS proposal_items (
  id TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('makeup', 'shoot')),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  staff_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  room_id TEXT REFERENCES rooms(id) ON DELETE RESTRICT,
  UNIQUE (proposal_id, position)
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('customer', 'studio')),
  message_type TEXT NOT NULL CHECK (message_type IN ('text', 'request', 'proposal')),
  text TEXT NOT NULL,
  request_payload JSONB,
  proposal_id TEXT REFERENCES proposals(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages (conversation_id, created_at);

CREATE TABLE IF NOT EXISTS bookings (
  code TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  conversation_id TEXT NOT NULL UNIQUE REFERENCES conversations(id) ON DELETE RESTRICT,
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  service_name TEXT NOT NULL,
  shoot_type TEXT NOT NULL,
  package_id TEXT NOT NULL REFERENCES packages(id) ON DELETE RESTRICT,
  package_name TEXT NOT NULL,
  duration_hours NUMERIC(4, 1) NOT NULL,
  edited_photos INTEGER NOT NULL,
  requires_makeup BOOLEAN NOT NULL DEFAULT FALSE,
  extras JSONB NOT NULL DEFAULT '[]'::jsonb,
  shoot_date DATE NOT NULL,
  requested_time JSONB,
  price INTEGER NOT NULL CHECK (price >= 0),
  deposit_amount INTEGER NOT NULL CHECK (deposit_amount >= 0),
  remaining_amount INTEGER NOT NULL CHECK (remaining_amount >= 0),
  status TEXT NOT NULL CHECK (status IN ('awaiting_deposit', 'booked', 'completed', 'cancelled')),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('unpaid', 'deposit_paid', 'paid_in_full')),
  editor_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  reservation_failure TEXT,
  selection_locked_at TIMESTAMPTZ,
  final_link TEXT,
  cancelled_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON bookings (customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status);

CREATE TABLE IF NOT EXISTS booking_items (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL REFERENCES bookings(code) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('makeup', 'shoot')),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  staff_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  room_id TEXT REFERENCES rooms(id) ON DELETE RESTRICT,
  UNIQUE (booking_code, position)
);

CREATE TABLE IF NOT EXISTS resource_reservations (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL REFERENCES bookings(code) ON DELETE CASCADE,
  booking_item_id TEXT NOT NULL REFERENCES booking_items(id) ON DELETE CASCADE,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('staff', 'room')),
  resource_id TEXT NOT NULL,
  shoot_date DATE NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_resource_reservations_lookup
  ON resource_reservations (resource_type, resource_id, shoot_date);
CREATE INDEX IF NOT EXISTS idx_resource_reservations_booking
  ON resource_reservations (booking_code);

CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL REFERENCES bookings(code) ON DELETE CASCADE,
  booking_item_id TEXT REFERENCES booking_items(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK (kind IN ('makeup', 'shoot', 'edit')),
  shoot_date DATE,
  start_time TEXT,
  end_time TEXT,
  room_id TEXT REFERENCES rooms(id) ON DELETE RESTRICT,
  staff_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('todo', 'in_progress', 'done')),
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (booking_code, booking_item_id)
);

CREATE INDEX IF NOT EXISTS idx_jobs_staff_id ON jobs (staff_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_jobs_one_makeup_per_booking
  ON jobs (booking_code) WHERE kind = 'makeup';
CREATE UNIQUE INDEX IF NOT EXISTS idx_jobs_one_edit_per_booking
  ON jobs (booking_code) WHERE kind = 'edit';

CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL REFERENCES bookings(code) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png')),
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 5242880),
  alt TEXT NOT NULL,
  uploaded_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_photos_booking_code ON photos (booking_code);

CREATE TABLE IF NOT EXISTS photo_selections (
  booking_code TEXT NOT NULL REFERENCES bookings(code) ON DELETE CASCADE,
  photo_id TEXT NOT NULL REFERENCES photos(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  locked_at TIMESTAMPTZ,
  PRIMARY KEY (booking_code, photo_id)
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL REFERENCES bookings(code) ON DELETE CASCADE,
  customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  kind TEXT NOT NULL CHECK (kind IN ('deposit', 'remaining')),
  amount INTEGER NOT NULL CHECK (amount > 0),
  status TEXT NOT NULL CHECK (status IN ('pending', 'succeeded', 'failed')),
  provider TEXT NOT NULL,
  gateway_ref TEXT UNIQUE,
  gateway_tx_id TEXT UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  confirmed_at TIMESTAMPTZ,
  failure_reason TEXT,
  reservation_failure JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking_code ON payments (booking_code);

CREATE TABLE IF NOT EXISTS late_payment_receipts (
  id TEXT PRIMARY KEY,
  payment_id TEXT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  booking_code TEXT NOT NULL REFERENCES bookings(code) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('deposit', 'remaining')),
  amount INTEGER NOT NULL CHECK (amount > 0),
  gateway_tx_id TEXT NOT NULL UNIQUE,
  gateway_paid_at TIMESTAMPTZ,
  received_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  status_label TEXT NOT NULL DEFAULT 'Nhận sau hạn',
  reconciled BOOLEAN NOT NULL DEFAULT FALSE,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_late_payment_receipts_booking
  ON late_payment_receipts (booking_code);

CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  booking_code TEXT NOT NULL REFERENCES bookings(code) ON DELETE CASCADE,
  customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  earliest_kind TEXT NOT NULL CHECK (earliest_kind IN ('makeup', 'shoot')),
  earliest_start TIMESTAMPTZ NOT NULL,
  send_at TIMESTAMPTZ NOT NULL,
  message TEXT NOT NULL,
  email_subject TEXT NOT NULL,
  email_location TEXT,
  email_status TEXT NOT NULL CHECK (email_status IN ('queued', 'sent', 'failed')),
  cancelled_at TIMESTAMPTZ,
  claiming_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reminders_due
  ON reminders (email_status, send_at, claiming_at) WHERE cancelled_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_reminders_customer_id ON reminders (customer_id);
