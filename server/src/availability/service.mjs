import { AppError, validationError } from '../errors.mjs';
import { loadSettings } from '../settings/routes.mjs';
import { asPlainObject } from '../validation.mjs';

const DAY_MS = 24 * 60 * 60 * 1000;

export function isStudioDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isStudioTime(value) {
  return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function isResourceId(value) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 100;
}

export async function loadResources(db) {
  const { rows: staff } = await db.query(
    `SELECT u.id, u.name, sp.skill
     FROM staff_profiles sp JOIN users u ON u.id = sp.user_id
     WHERE u.active AND u.role = 'staff'
     ORDER BY sp.skill, u.created_at, u.id DESC`,
  );
  const { rows: rooms } = await db.query('SELECT id, name FROM rooms ORDER BY id');
  return { staff, rooms, costumes: [] };
}

function openingHoursFor(date, settings) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return settings.openingHours[day === 0 || day === 6 ? 'weekend' : 'weekday'];
}

export function resourcesForItem({ staffId, roomId }) {
  const staff = { type: 'staff', id: staffId };
  return roomId ? [staff, { type: 'room', id: roomId }] : [staff];
}

export async function validateSchedule(db, value) {
  const { date, items } = asPlainObject(value);
  const fields = {};
  if (!isStudioDate(date)) fields.date = 'Ngày chụp phải là ngày hợp lệ theo YYYY-MM-DD';
  if (!Array.isArray(items) || items.length < 1 || items.length > 4) {
    fields.items = 'Lịch cần từ 1 đến 4 ca';
  }
  if (Object.keys(fields).length) throw validationError(fields);

  const resources = await loadResources(db);
  const settings = await loadSettings(db);
  const { open, close } = openingHoursFor(date, settings);
  const cleanedItems = items.map((raw, index) => {
    const { kind, start, end, staffId, roomId } = asPlainObject(raw);
    const field = `items.${index}`;
    const staff = resources.staff.find(({ id }) => id === staffId);
    if (kind !== 'makeup' && kind !== 'shoot') fields[`${field}.kind`] = 'Loại ca phải là makeup hoặc shoot';
    if (!isStudioTime(start) || start < open || start >= close) {
      fields[`${field}.start`] = `Giờ bắt đầu phải trong giờ mở cửa ${open}–${close}`;
    }
    if (!isStudioTime(end) || end > close || end <= open) {
      fields[`${field}.end`] = `Giờ kết thúc phải trong giờ mở cửa ${open}–${close}`;
    } else if (isStudioTime(start) && end <= start) {
      fields[`${field}.end`] = 'Giờ kết thúc phải sau giờ bắt đầu';
    }
    if (!isResourceId(staffId) || !staff) {
      fields[`${field}.staffId`] = 'Nhân viên không tồn tại hoặc đã ngừng hoạt động';
    } else if (staff.skill !== (kind === 'makeup' ? 'makeup' : 'photo')) {
      fields[`${field}.staffId`] = 'Kỹ năng của nhân viên không phù hợp với ca';
    }
    if (roomId !== null || kind === 'shoot') {
      if (!isResourceId(roomId) || !resources.rooms.some(({ id }) => id === roomId)) {
        fields[`${field}.roomId`] = 'Vui lòng chọn phòng hợp lệ';
      }
    }
    return { kind, start, end, staffId, roomId };
  });
  if (Object.keys(fields).length) throw validationError(fields);
  return { date, items: cleanedItems, resources, settings };
}

export async function readBusyIntervals(db, date, excludedBooking = null) {
  const { rows } = await db.query(
    `SELECT DISTINCT ON (rr.resource_type, rr.resource_id, rr.start_time, rr.end_time, rr.booking_code)
         rr.resource_type, rr.resource_id, rr.start_time, rr.end_time, rr.booking_code,
         bi.kind, b.shoot_type
     FROM resource_reservations rr
     JOIN bookings b ON b.code = rr.booking_code AND b.status = 'booked'
     JOIN booking_items bi ON bi.id = rr.booking_item_id
     WHERE rr.shoot_date = $1 AND ($2::text IS NULL OR rr.booking_code <> $2)
     ORDER BY rr.resource_type, rr.resource_id, rr.start_time, rr.end_time, rr.booking_code, bi.position`,
    [date, excludedBooking],
  );
  return rows;
}

function overlaps(item, start, end) {
  return item.start < end && start < item.end;
}

export function findResourceClashes(items, resources, busy) {
  const clashes = [];
  for (const [itemIndex, item] of items.entries()) {
    for (const resource of resourcesForItem(item)) {
      const list = resource.type === 'staff' ? resources.staff : resources.rooms;
      const name = list.find(({ id }) => id === resource.id)?.name ?? resource.id;
      const snapshot = { ...resource, name };
      const add = (busyFrom, busyTo) => {
        const kind = item.kind === 'makeup' ? 'makeup' : 'chụp';
        clashes.push({
          itemIndex,
          resource: snapshot,
          busyFrom,
          busyTo,
          reason: `${name} bận ${busyFrom}–${busyTo} nên ${kind} ${item.start}–${item.end} bị trùng`,
        });
      };
      for (const interval of busy) {
        if (
          interval.resource_type === resource.type &&
          interval.resource_id === resource.id &&
          overlaps(item, interval.start_time, interval.end_time)
        ) {
          add(interval.start_time, interval.end_time);
        }
      }
      for (const earlier of items.slice(0, itemIndex)) {
        if (
          resourcesForItem(earlier).some((other) => other.type === resource.type && other.id === resource.id) &&
          overlaps(item, earlier.start, earlier.end)
        ) {
          add(earlier.start, earlier.end);
        }
      }
    }
  }
  return clashes;
}

function minutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

function asTime(value) {
  const hour = String(Math.floor(value / 60)).padStart(2, '0');
  const minute = String(value % 60).padStart(2, '0');
  return `${hour}:${minute}`;
}

function labelSchedule(items, { staff, rooms }) {
  return items
    .map((item) => {
      const kind = item.kind === 'makeup' ? 'Makeup' : 'Chụp';
      const person = staff.find(({ id }) => id === item.staffId)?.name;
      const room = rooms.find(({ id }) => id === item.roomId)?.name;
      return `${kind} ${item.start}–${item.end} với ${person}${room ? ` · ${room}` : ''}`;
    })
    .join(' · ');
}

async function suggestSchedules(db, schedule, busy, excludedBooking) {
  const { date, items, resources, settings } = schedule;
  if (findResourceClashes(items, resources, []).length) return [];

  const first = Math.min(...items.map((item) => minutes(item.start)));
  const last = Math.max(...items.map((item) => minutes(item.end)));
  const baseTime = new Date(`${date}T00:00:00Z`).getTime();
  const suggestions = [];
  for (let dayOffset = 0; dayOffset <= 7 && suggestions.length < 3; dayOffset += 1) {
    const alternativeDate = new Date(baseTime + dayOffset * DAY_MS).toISOString().slice(0, 10);
    if (!isStudioDate(alternativeDate)) break;
    const { open, close } = openingHoursFor(alternativeDate, settings);
    const intervals = dayOffset === 0 ? busy : await readBusyIntervals(db, alternativeDate, excludedBooking);
    const earliest = minutes(open) - first;
    const latest = minutes(close) - last;
    const preferred = Math.max(earliest, Math.min(latest, 0));
    const shifts = [];
    for (let shift = preferred; shift <= latest; shift += 1) shifts.push(shift);
    for (let shift = preferred - 1; shift >= earliest; shift -= 1) shifts.push(shift);
    const offeredShifts = [];
    for (const shift of shifts) {
      if (offeredShifts.some((offered) => Math.abs(offered - shift) < 30)) continue;
      const moved = items.map((item) => ({
        ...item,
        start: asTime(minutes(item.start) + shift),
        end: asTime(minutes(item.end) + shift),
      }));
      if (findResourceClashes(moved, resources, intervals).length) continue;
      offeredShifts.push(shift);
      const label = labelSchedule(moved, resources);
      suggestions.push({
        date: alternativeDate,
        label: dayOffset === 0 ? label : `${alternativeDate} · ${label}`,
        items: moved,
      });
      if (suggestions.length === 3) break;
    }
  }
  return suggestions;
}

export async function inspectSchedule(db, schedule, excludedBooking = null) {
  const busy = await readBusyIntervals(db, schedule.date, excludedBooking);
  const clashes = findResourceClashes(schedule.items, schedule.resources, busy);
  const suggestions = clashes.length ? await suggestSchedules(db, schedule, busy, excludedBooking) : [];
  return { available: clashes.length === 0, clashes, suggestions };
}

export async function requireFreeSchedule(db, schedule, excludedBooking = null) {
  const { available, clashes, suggestions } = await inspectSchedule(db, schedule, excludedBooking);
  if (!available) {
    throw new AppError(409, 'CLASH', 'Khung giờ có người hoặc phòng đang bận', { details: { clashes, suggestions } });
  }
}

export async function loadDaySchedule(db, date) {
  if (!isStudioDate(date)) throw validationError({ date: 'Ngày chụp phải là ngày hợp lệ theo YYYY-MM-DD' });
  const { staff, rooms } = await loadResources(db);
  const busy = await readBusyIntervals(db, date);
  const resources = [
    ...staff.map(({ id, name }) => ({ id, name, type: 'staff' })),
    ...rooms.map(({ id, name }) => ({ id, name, type: 'room' })),
  ];
  return {
    date,
    rows: resources.map((resource) => ({
      resource,
      busy: busy
        .filter((interval) => interval.resource_type === resource.type && interval.resource_id === resource.id)
        .map((interval) => ({
          start: interval.start_time,
          end: interval.end_time,
          bookingCode: interval.booking_code,
          label: `${interval.kind === 'makeup' ? 'Makeup' : 'Chụp'} ${interval.shoot_type}`,
        })),
    })),
  };
}
