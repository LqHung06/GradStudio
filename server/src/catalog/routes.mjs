import express from 'express';

import { AppError, validationError } from '../errors.mjs';

const SERVICE_ID_PATTERN = /^[a-z0-9-]+$/i;

function formatService(row) {
  return {
    id: row.id,
    name: row.name,
    fromPrice: Number(row.from_price),
    priceUnit: row.price_unit ?? null,
    description: row.description,
    image: row.image_url,
    shootTypes: Array.isArray(row.shoot_types) ? row.shoot_types : [],
  };
}

function formatPackage(row) {
  return {
    id: row.id,
    serviceId: row.service_id,
    name: row.name,
    durationHours: Number(row.duration_hours),
    editedPhotos: Number(row.edited_photos),
    price: Number(row.price),
    includesMakeup: Boolean(row.includes_makeup),
    includes: Array.isArray(row.includes) ? row.includes : [],
  };
}

export function createCatalogRouter(pool) {
  const router = express.Router();

  router.get('/services', async (_req, res) => {
    const { rows } = await pool.query(
      `SELECT id, name, from_price, price_unit, description, image_url, shoot_types
       FROM services
       ORDER BY sort_order ASC, id ASC`,
    );
    res.status(200).json({ services: rows.map(formatService) });
  });

  router.get('/packages', async (req, res) => {
    const rawServiceId = req.query.serviceId;
    if (rawServiceId !== undefined) {
      if (typeof rawServiceId !== 'string' || !SERVICE_ID_PATTERN.test(rawServiceId)) {
        throw validationError({ serviceId: 'Dịch vụ không hợp lệ' });
      }
      const { rowCount } = await pool.query(
        'SELECT 1 FROM services WHERE id = $1',
        [rawServiceId],
      );
      if (rowCount === 0) {
        throw validationError({ serviceId: 'Dịch vụ không tồn tại' });
      }

      const { rows } = await pool.query(
        `SELECT id, service_id, name, duration_hours, edited_photos, price, includes_makeup, includes
         FROM packages
         WHERE service_id = $1
         ORDER BY sort_order ASC, id ASC`,
        [rawServiceId],
      );
      res.status(200).json({ packages: rows.map(formatPackage) });
      return;
    }

    const { rows } = await pool.query(
      `SELECT id, service_id, name, duration_hours, edited_photos, price, includes_makeup, includes
       FROM packages
       ORDER BY sort_order ASC, id ASC`,
    );
    res.status(200).json({ packages: rows.map(formatPackage) });
  });

  router.get('/packages/:id', async (req, res) => {
    const packageId = String(req.params.id || '');
    const { rows } = await pool.query(
      `SELECT
         p.id, p.service_id, p.name, p.duration_hours, p.edited_photos,
         p.price, p.includes_makeup, p.includes,
         s.name AS service_name
       FROM packages p
       JOIN services s ON s.id = p.service_id
       WHERE p.id = $1`,
      [packageId],
    );
    const row = rows[0];
    if (!row) {
      throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy gói chụp này');
    }

    res.status(200).json({
      package: {
        ...formatPackage(row),
        service: {
          id: row.service_id,
          name: row.service_name,
        },
      },
    });
  });

  router.get('/extras', async (_req, res) => {
    const { rows } = await pool.query(
      `SELECT id, name, note
       FROM extras
       ORDER BY id ASC`,
    );
    res.status(200).json({
      extras: rows.map((row) => ({
        id: row.id,
        name: row.name,
        note: row.note,
      })),
    });
  });

  router.get('/portfolio', async (_req, res) => {
    const { rows } = await pool.query(
      `SELECT id, title, service_id, image_url, alt
       FROM portfolio
       ORDER BY sort_order ASC, id ASC`,
    );
    res.status(200).json({
      photos: rows.map((row) => ({
        id: row.id,
        title: row.title,
        serviceId: row.service_id,
        url: row.image_url,
        alt: row.alt,
      })),
    });
  });

  router.get('/reviews', async (_req, res) => {
    const { rows } = await pool.query(
      `SELECT id, author_name, initials, rating, text, service_id,
              TO_CHAR(review_date, 'YYYY-MM-DD') AS review_date
       FROM reviews
       ORDER BY review_date DESC, id ASC`,
    );
    res.status(200).json({
      reviews: rows.map((row) => ({
        id: row.id,
        author: row.author_name,
        initials: row.initials,
        rating: Number(row.rating),
        text: row.text,
        serviceId: row.service_id,
        date: row.review_date,
      })),
    });
  });

  return router;
}
