import { formatIsoPlus07, getServerNow } from '../config.mjs';
import { withTransaction } from '../db/index.mjs';
import { AppError } from '../errors.mjs';

const JOB_SELECT = `
  SELECT
    j.id,
    j.booking_code,
    j.kind,
    TO_CHAR(j.shoot_date, 'YYYY-MM-DD') AS shoot_date,
    j.start_time,
    j.end_time,
    j.room_id,
    r.name AS room_name,
    j.staff_id,
    u.name AS staff_name,
    b.customer_id,
    c.name AS customer_name,
    b.package_name,
    j.status,
    j.note,
    (SELECT COUNT(*)::int FROM photos p WHERE p.booking_code = j.booking_code) AS preview_count
  FROM jobs j
  JOIN bookings b ON b.code = j.booking_code
  JOIN users u ON u.id = j.staff_id
  JOIN users c ON c.id = b.customer_id
  LEFT JOIN rooms r ON r.id = j.room_id
`;

const SORT_CLAUSES = {
  default: '(j.shoot_date IS NULL) ASC, j.shoot_date ASC, j.start_time ASC NULLS LAST, j.booking_code ASC, j.kind ASC',
  date_asc: '(j.shoot_date IS NULL) ASC, j.shoot_date ASC, j.start_time ASC NULLS LAST, j.booking_code ASC, j.kind ASC',
  date_desc: '(j.shoot_date IS NULL) ASC, j.shoot_date DESC, j.start_time DESC NULLS LAST, j.booking_code DESC, j.kind ASC',
};

export function formatJob(row) {
  return {
    id: row.id,
    bookingCode: row.booking_code,
    kind: row.kind,
    date: row.shoot_date ?? null,
    start: row.start_time ?? null,
    end: row.end_time ?? null,
    room: row.room_id ? { id: row.room_id, name: row.room_name } : null,
    staff: { id: row.staff_id, name: row.staff_name },
    customer: { id: row.customer_id, name: row.customer_name },
    packageName: row.package_name,
    status: row.status,
    note: row.note,
    previewCount: row.preview_count,
  };
}

/**
 * Lists jobs assigned to a single staff member, ordered by date/time with edit jobs last.
 */
export async function listStaffJobs(pool, staffId, { status = null, sort = 'default' } = {}) {
  const orderBy = SORT_CLAUSES[sort] || SORT_CLAUSES.default;
  const params = [staffId];
  let where = 'WHERE j.staff_id = $1';
  if (status) {
    params.push(status);
    where += ` AND j.status = $${params.length}`;
  }

  const { rows } = await pool.query(`${JOB_SELECT} ${where} ORDER BY ${orderBy}`, params);
  return rows.map(formatJob);
}

/**
 * Fetches one job only if assigned to `staffId`.
 */
export async function getStaffJobById(db, jobId, staffId) {
  const { rows } = await db.query(
    `${JOB_SELECT} WHERE j.id = $1 AND j.staff_id = $2`,
    [jobId, staffId],
  );
  return rows[0] ? formatJob(rows[0]) : null;
}

/**
 * Idempotently creates shoot + edit (2 jobs) or makeup + shoot + edit (3 jobs)
 * inside an existing reservation/recovery transaction (R4).
 */
export async function createJobsForBooking(db, bookingCode) {
  const { rows: bookingRows } = await db.query(
    `SELECT code, requires_makeup, extras, editor_id,
            TO_CHAR(shoot_date, 'YYYY-MM-DD') AS shoot_date
     FROM bookings
     WHERE code = $1`,
    [bookingCode],
  );
  const booking = bookingRows[0];
  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy booking này');
  }

  const { rows: items } = await db.query(
    `SELECT id, kind, start_time, end_time, staff_id, room_id
     FROM booking_items
     WHERE booking_code = $1
     ORDER BY position ASC`,
    [bookingCode],
  );

  const shootItem = items.find((item) => item.kind === 'shoot');
  if (!shootItem) {
    throw new AppError(409, 'CONFLICT', 'Booking chưa có ca chụp hợp lệ để tạo công việc');
  }

  const extras = Array.isArray(booking.extras) ? booking.extras : [];
  const makeupItem = items.find((item) => item.kind === 'makeup') ?? null;
  const needsMakeup = Boolean(
    booking.requires_makeup ||
    extras.some((extra) => extra?.id === 'ex-makeup') ||
    makeupItem,
  );

  if (needsMakeup && !makeupItem) {
    throw new AppError(409, 'CONFLICT', 'Booking có yêu cầu make-up nhưng thiếu ca make-up trong lịch');
  }

  if (needsMakeup && makeupItem) {
    await db.query(
      `INSERT INTO jobs (id, booking_code, booking_item_id, kind, shoot_date, start_time, end_time, room_id, staff_id, status, note)
       VALUES ($1, $2, $3, 'makeup', $4, $5, $6, $7, $8, 'todo', '')
       ON CONFLICT (id) DO NOTHING`,
      [
        `J-${bookingCode}-makeup`,
        bookingCode,
        makeupItem.id,
        booking.shoot_date,
        makeupItem.start_time,
        makeupItem.end_time,
        makeupItem.room_id,
        makeupItem.staff_id,
      ],
    );
  }

  await db.query(
    `INSERT INTO jobs (id, booking_code, booking_item_id, kind, shoot_date, start_time, end_time, room_id, staff_id, status, note)
     VALUES ($1, $2, $3, 'shoot', $4, $5, $6, $7, $8, 'todo', '')
     ON CONFLICT (id) DO NOTHING`,
    [
      `J-${bookingCode}-shoot`,
      bookingCode,
      shootItem.id,
      booking.shoot_date,
      shootItem.start_time,
      shootItem.end_time,
      shootItem.room_id,
      shootItem.staff_id,
    ],
  );

  const editorId = booking.editor_id || shootItem.staff_id;
  await db.query(
    `INSERT INTO jobs (id, booking_code, booking_item_id, kind, shoot_date, start_time, end_time, room_id, staff_id, status, note)
     VALUES ($1, $2, NULL, 'edit', NULL, NULL, NULL, NULL, $3, 'todo', '')
     ON CONFLICT (id) DO NOTHING`,
    [`J-${bookingCode}-edit`, bookingCode, editorId],
  );

  const { rows: createdRows } = await db.query(
    `${JOB_SELECT} WHERE j.booking_code = $1 ORDER BY ${SORT_CLAUSES.default}`,
    [bookingCode],
  );
  return createdRows.map(formatJob);
}

/**
 * Updates one assigned staff job while enforcing all PA#4 R6/PO 03/12/2026 locks transactionally.
 */
export async function updateStaffJob(pool, config, { jobId, staffId, status, note }) {
  return withTransaction(pool, async (client) => {
    const { rows: targetRows } = await client.query(
      'SELECT booking_code FROM jobs WHERE id = $1',
      [jobId],
    );
    const bookingCode = targetRows[0]?.booking_code;
    if (!bookingCode) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy việc này');
    }

    // Lock booking row before job row to match G10 lock ordering and avoid deadlocks.
    const { rows: bookingRows } = await client.query(
      `SELECT code, status AS booking_status, payment_status, final_link
       FROM bookings
       WHERE code = $1
       FOR UPDATE`,
      [bookingCode],
    );
    const booking = bookingRows[0];
    if (!booking) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy việc này');
    }

    const { rows: jobRows } = await client.query(
      `SELECT id, booking_code, kind, status AS job_status, note AS job_note
       FROM jobs
       WHERE id = $1 AND staff_id = $2
       FOR UPDATE`,
      [jobId, staffId],
    );
    const job = jobRows[0];
    if (!job) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy việc này');
    }
    const current = { ...job, ...booking };

    if (current.booking_status === 'cancelled') {
      throw new AppError(409, 'CONFLICT', 'Booking đã hủy, không thể cập nhật công việc');
    }

    if (current.kind === 'edit') {
      if (current.final_link !== null || current.booking_status === 'completed') {
        throw new AppError(409, 'CONFLICT', 'Booking đã gắn link ảnh hoàn chỉnh, không thể cập nhật việc chỉnh ảnh');
      }
      const { rows: [{ selected_count: selectedCount }] } = await client.query(
        'SELECT COUNT(*)::int AS selected_count FROM photo_selections WHERE booking_code = $1',
        [current.booking_code],
      );
      if (selectedCount === 0 || current.payment_status !== 'paid_in_full') {
        throw new AppError(
          409,
          'CONFLICT',
          'Chỉ được cập nhật việc chỉnh ảnh sau khi khách đã lưu danh sách ảnh và thanh toán đủ 70%',
        );
      }
    } else {
      if (current.payment_status === 'paid_in_full' || current.booking_status === 'completed') {
        throw new AppError(409, 'CONFLICT', 'Khách đã thanh toán đủ 70%, không thể cập nhật việc makeup/chụp ảnh');
      }

      // PO 03/12/2026: active unexpired pending 70% payment locks shoot/makeup from leaving done.
      if (current.job_status === 'done' && status !== 'done') {
        const { rows: pendingPayments } = await client.query(
          `SELECT id, expires_at
           FROM payments
           WHERE booking_code = $1 AND kind = 'remaining' AND status = 'pending'
           ORDER BY expires_at DESC
           LIMIT 1`,
          [current.booking_code],
        );
        const activeAttempt = pendingPayments[0];
        if (activeAttempt && getServerNow(config).getTime() < new Date(activeAttempt.expires_at).getTime()) {
          const message = current.kind === 'makeup'
            ? 'Khách đang thanh toán 70% còn lại, tạm khóa chuyển trạng thái việc makeup.'
            : 'Khách đang thanh toán 70% còn lại, tạm khóa chuyển trạng thái việc chụp ảnh.';
          throw new AppError(409, 'CONFLICT', message, {
            details: { retryAt: formatIsoPlus07(activeAttempt.expires_at) },
          });
        }
      }
    }

    const nextNote = note === undefined ? current.job_note : note;
    await client.query(
      'UPDATE jobs SET status = $2, note = $3 WHERE id = $1',
      [jobId, status, nextNote],
    );

    return getStaffJobById(client, jobId, staffId);
  });
}
