import express from 'express';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { AppError, validationError } from '../errors.mjs';
import { asPlainObject } from '../validation.mjs';
import { getStaffJobById, listStaffJobs, updateStaffJob } from './service.mjs';

const VALID_JOB_STATUSES = new Set(['todo', 'in_progress', 'done']);
const VALID_SORTS = new Set(['default', 'date_asc', 'date_desc']);

function parseJobListQuery(query) {
  const fields = {};
  let status = null;
  let sort = 'default';

  if (query.status !== undefined) {
    if (typeof query.status !== 'string' || !VALID_JOB_STATUSES.has(query.status)) {
      fields.status = 'Trạng thái không hợp lệ';
    } else {
      status = query.status;
    }
  }

  if (query.sort !== undefined) {
    if (typeof query.sort !== 'string' || !VALID_SORTS.has(query.sort)) {
      fields.sort = 'Tham số sắp xếp không hợp lệ';
    } else {
      sort = query.sort;
    }
  }

  if (Object.keys(fields).length > 0) {
    throw validationError(fields);
  }
  return { status, sort };
}

function validatePatchJobBody(body) {
  const fields = {};
  const payload = asPlainObject(body);

  if (typeof payload.status !== 'string' || !VALID_JOB_STATUSES.has(payload.status)) {
    fields.status = 'Trạng thái không hợp lệ';
  }

  let note;
  if (payload.note !== undefined) {
    if (typeof payload.note !== 'string' || payload.note.length > 500) {
      fields.note = 'Ghi chú tối đa 500 ký tự';
    } else {
      note = payload.note;
    }
  }

  if (Object.keys(fields).length > 0) {
    throw validationError(fields);
  }

  return { status: payload.status, note };
}

export function createJobsRouter(pool, config) {
  const router = express.Router();
  router.use(requireAuth(pool, config), requireRole('staff'));

  router.get('/', async (req, res) => {
    const { status, sort } = parseJobListQuery(req.query);
    const jobs = await listStaffJobs(pool, req.auth.id, { status, sort });
    res.status(200).json({ jobs });
  });

  router.get('/:id', async (req, res) => {
    const job = await getStaffJobById(pool, String(req.params.id || ''), req.auth.id);
    if (!job) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy việc này');
    }
    res.status(200).json({ job });
  });

  router.patch('/:id', async (req, res) => {
    const jobId = String(req.params.id || '');
    // Verify existence & ownership first so out-of-scope staff receive 404 before body details.
    const existing = await getStaffJobById(pool, jobId, req.auth.id);
    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy việc này');
    }

    const { status, note } = validatePatchJobBody(req.body);
    const job = await updateStaffJob(pool, config, {
      jobId,
      staffId: req.auth.id,
      status,
      note,
    });
    res.status(200).json({ job });
  });

  return router;
}
