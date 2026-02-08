import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { prisma } from '../utils/prisma.js';
import logger from '../utils/logger.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Get Gmail sync status
router.get('/status', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        gmailSyncEnabled: true,
        lastGmailSync: true,
      },
    });

    const activeJobs = await prisma.processingJob.findMany({
      where: {
        userId: req.user!.id,
        status: { in: ['PENDING', 'RUNNING'] },
      },
      orderBy: { createdAt: 'desc' },
      take: 1,
    });

    res.json({
      syncEnabled: user?.gmailSyncEnabled || false,
      lastSync: user?.lastGmailSync,
      activeJob: activeJobs[0] || null,
    });
  } catch (error) {
    logger.error('Error fetching Gmail status', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to fetch sync status' });
  }
});

// Disconnect Gmail
router.post('/disconnect', async (req, res) => {
  try {
    await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        gmailSyncEnabled: false,
        gmailAccessToken: null,
        gmailRefreshToken: null,
        gmailTokenExpiry: null,
      },
    });

    logger.info('Gmail disconnected', { userId: req.user!.id });
    res.json({ message: 'Gmail disconnected successfully' });
  } catch (error) {
    logger.error('Error disconnecting Gmail', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to disconnect Gmail' });
  }
});

// Trigger manual sync (placeholder for Phase 2)
router.post('/sync', async (req, res) => {
  try {
    // TODO: Implement in Phase 2 - trigger email fetch job
    logger.info('Manual sync requested', { userId: req.user!.id });
    res.json({ message: 'Sync job queued' });
  } catch (error) {
    logger.error('Error triggering sync', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to trigger sync' });
  }
});

export default router;
