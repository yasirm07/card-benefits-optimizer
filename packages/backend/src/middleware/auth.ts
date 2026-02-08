import { Request, Response, NextFunction } from 'express';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  // Always proceed, but req.user will be undefined if not authenticated
  next();
}
