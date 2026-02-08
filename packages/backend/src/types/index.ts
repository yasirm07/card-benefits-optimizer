import { User } from '@prisma/client';

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  googleId: string | null;
}

declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
  }
}

declare global {
  namespace Express {
    interface User extends SessionUser {}
  }
}
