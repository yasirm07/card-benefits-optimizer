import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { prisma } from '../utils/prisma.js';
import logger from '../utils/logger.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Get opportunities
router.get('/', async (req, res) => {
  try {
    const { status, type, limit = '20', offset = '0' } = req.query;

    const where: any = { userId: req.user!.id };
    if (status) where.status = status;
    if (type) where.type = type;

    const [opportunities, total] = await Promise.all([
      prisma.opportunity.findMany({
        where,
        include: {
          emailRecord: {
            select: {
              subject: true,
              sender: true,
              receivedDate: true,
            },
          },
        },
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
        take: parseInt(limit as string),
        skip: parseInt(offset as string),
      }),
      prisma.opportunity.count({ where }),
    ]);

    res.json({
      data: opportunities,
      pagination: {
        total,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        hasMore: total > parseInt(offset as string) + parseInt(limit as string),
      },
    });
  } catch (error) {
    logger.error('Error fetching opportunities', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to fetch opportunities' });
  }
});

// Get opportunity by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const opportunity = await prisma.opportunity.findUnique({
      where: { id },
      include: {
        emailRecord: {
          select: {
            subject: true,
            sender: true,
            receivedDate: true,
            snippet: true,
          },
        },
      },
    });

    if (!opportunity || opportunity.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    // Mark as viewed if not already
    if (!opportunity.viewedAt) {
      await prisma.opportunity.update({
        where: { id },
        data: { viewedAt: new Date(), status: 'VIEWED' },
      });
    }

    res.json({ opportunity });
  } catch (error) {
    logger.error('Error fetching opportunity', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to fetch opportunity' });
  }
});

// Update opportunity
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, userNotes } = req.body;

    const opportunity = await prisma.opportunity.findUnique({ where: { id } });
    if (!opportunity || opportunity.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (userNotes !== undefined) updateData.userNotes = userNotes;

    if (status === 'DISMISSED') updateData.dismissedAt = new Date();
    if (status === 'ACTION_TAKEN') updateData.actionTakenAt = new Date();

    const updated = await prisma.opportunity.update({
      where: { id },
      data: updateData,
    });

    logger.info('Opportunity updated', { opportunityId: id, userId: req.user!.id, status });
    res.json({ opportunity: updated });
  } catch (error) {
    logger.error('Error updating opportunity', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to update opportunity' });
  }
});

// Get opportunity statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await prisma.opportunity.groupBy({
      by: ['type', 'status'],
      where: { userId: req.user!.id },
      _count: true,
      _sum: { estimatedValue: true },
    });

    res.json({ stats });
  } catch (error) {
    logger.error('Error fetching stats', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;
