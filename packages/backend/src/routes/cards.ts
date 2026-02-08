import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { prisma } from '../utils/prisma.js';
import logger from '../utils/logger.js';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Get user's cards
router.get('/', async (req, res) => {
  try {
    const cards = await prisma.card.findMany({
      where: { userId: req.user!.id, isActive: true },
      orderBy: { addedAt: 'desc' },
    });
    res.json({ cards });
  } catch (error) {
    logger.error('Error fetching cards', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to fetch cards' });
  }
});

// Add a new card
router.post('/', async (req, res) => {
  try {
    const { cardType, lastFour, nickname } = req.body;

    if (!cardType) {
      return res.status(400).json({ error: 'Card type is required' });
    }

    const card = await prisma.card.create({
      data: {
        userId: req.user!.id,
        cardType,
        lastFour,
        nickname,
      },
    });

    logger.info('Card added', { cardId: card.id, userId: req.user!.id, cardType });
    res.status(201).json({ card });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Card already exists' });
    }
    logger.error('Error adding card', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to add card' });
  }
});

// Remove a card
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const card = await prisma.card.findUnique({ where: { id } });
    if (!card || card.userId !== req.user!.id) {
      return res.status(404).json({ error: 'Card not found' });
    }

    await prisma.card.update({
      where: { id },
      data: { isActive: false },
    });

    logger.info('Card removed', { cardId: id, userId: req.user!.id });
    res.json({ message: 'Card removed successfully' });
  } catch (error) {
    logger.error('Error removing card', { error, userId: req.user!.id });
    res.status(500).json({ error: 'Failed to remove card' });
  }
});

export default router;
