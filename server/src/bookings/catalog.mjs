import { isResourceId } from '../availability/service.mjs';
import { validationError } from '../errors.mjs';

export function validExtraIds(ids) {
  return Array.isArray(ids) && ids.length <= 20 && ids.every(isResourceId) && new Set(ids).size === ids.length;
}

export async function readExtras(db, ids, field) {
  if (!ids.length) return [];
  const { rows } = await db.query('SELECT id, name FROM extras WHERE id = ANY($1::text[])', [ids]);
  const byId = new Map(rows.map((extra) => [extra.id, extra]));
  if (ids.some((id) => !byId.has(id))) throw validationError({ [field]: 'Dịch vụ thêm không tồn tại' });
  return ids.map((id) => byId.get(id));
}

export async function readPackage(db, id) {
  const { rows } = await db.query(
    `SELECT p.id, p.name, p.service_id, s.name AS service_name,
            p.price, p.duration_hours, p.edited_photos, p.includes_makeup
     FROM packages p JOIN services s ON s.id = p.service_id
     WHERE p.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export function hasMakeupExtra(extraIds) {
  return extraIds.includes('ex-makeup');
}

export function hasCompatibleMakeup(items) {
  const shoot = items.find((item) => item.kind === 'shoot');
  const makeup = items.find((item) => item.kind === 'makeup');
  return Boolean(shoot && makeup && makeup.start <= shoot.start);
}
