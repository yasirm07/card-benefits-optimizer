import { Router } from 'express';
import passport from 'passport';
import logger from '../utils/logger.js';

const router = Router();

// Initiate Google OAuth flow
router.get('/google', passport.authenticate('google'));

// Google OAuth callback
router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/login?error=auth_failed' }),
  (req, res) => {
    logger.info('OAuth callback successful', { userId: req.user?.id });
    // Redirect to frontend dashboard
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?auth=success`);
  }
);

// Logout
router.post('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      logger.error('Logout error', { error: err });
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: 'Logged out successfully' });
  });
});

// Get current user
router.get('/me', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  res.json({ user: req.user });
});

export default router;
