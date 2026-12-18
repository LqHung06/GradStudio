import express from 'express';

import { requireAuth, requireRole } from '../auth/middleware.mjs';
import { validationError } from '../errors.mjs';
import { conversationSummary, readConversationDetail, readConversations } from './records.mjs';
import { answerProposal, conversationStatuses, proposeSchedule, sendMessage } from './service.mjs';

export function createConversationsRouter(pool, config) {
  const router = express.Router();
  router.use(requireAuth(pool, config));

  router.get('/', requireRole('customer', 'admin'), async (req, res) => {
    const { status } = req.query;
    if (status !== undefined && !conversationStatuses.includes(status)) {
      throw validationError({ status: 'Trạng thái hội thoại không hợp lệ' });
    }
    const rows = await readConversations(pool, {
      status,
      customerId: req.auth.role === 'customer' ? req.auth.id : null,
    });
    res.json({ conversations: rows.map(conversationSummary) });
  });
  router.post('/', requireRole('customer'), async (req, res) => {
    const { status, body } = await sendMessage(pool, config, req.auth, req.body);
    res.status(status).json(body);
  });
  router.get('/:id', requireRole('customer', 'admin'), async (req, res) => {
    const conversation = await readConversationDetail(pool, req.params.id, req.auth);
    res.json({ conversation });
  });
  router.post('/:id/messages', requireRole('customer', 'admin'), async (req, res) => {
    const { status, body } = await sendMessage(pool, config, req.auth, req.body, req.params.id);
    res.status(status).json(body);
  });
  router.post('/:id/proposals', requireRole('admin'), async (req, res) => {
    res.status(201).json(await proposeSchedule(pool, config, req.auth, req.params.id, req.body));
  });
  router.patch('/:id/proposals/:proposalId', requireRole('customer'), async (req, res) => {
    res.json(await answerProposal(pool, config, req.auth, req.params.id, req.params.proposalId, req.body));
  });
  return router;
}
