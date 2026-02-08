import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { prisma } from '../utils/prisma.js';
import { encrypt } from '../utils/encryption.js';
import logger from '../utils/logger.js';
import type { SessionUser } from '../types/index.js';

export function configurePassport() {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        callbackURL: process.env.GOOGLE_REDIRECT_URI!,
        scope: [
          'profile',
          'email',
          'https://www.googleapis.com/auth/gmail.readonly',
        ],
        accessType: 'offline',
        prompt: 'consent', // Force consent to get refresh token
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) {
            return done(new Error('No email found in Google profile'));
          }

          // Encrypt tokens before storing
          const encryptedAccessToken = encrypt(accessToken);
          const encryptedRefreshToken = refreshToken ? encrypt(refreshToken) : null;

          // Token expiry (Google tokens typically expire in 1 hour)
          const tokenExpiry = new Date(Date.now() + 3600 * 1000);

          // Find or create user
          let user = await prisma.user.findUnique({
            where: { googleId: profile.id },
          });

          if (user) {
            // Update existing user with new tokens
            user = await prisma.user.update({
              where: { id: user.id },
              data: {
                gmailAccessToken: encryptedAccessToken,
                gmailRefreshToken: encryptedRefreshToken,
                gmailTokenExpiry: tokenExpiry,
                gmailSyncEnabled: true,
                name: profile.displayName,
              },
            });
          } else {
            // Create new user
            user = await prisma.user.create({
              data: {
                email,
                name: profile.displayName,
                googleId: profile.id,
                gmailAccessToken: encryptedAccessToken,
                gmailRefreshToken: encryptedRefreshToken,
                gmailTokenExpiry: tokenExpiry,
                gmailSyncEnabled: true,
              },
            });
          }

          logger.info('User authenticated', { userId: user.id, email: user.email });

          const sessionUser: SessionUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            googleId: user.googleId,
          };

          return done(null, sessionUser);
        } catch (error) {
          logger.error('Authentication error', { error });
          return done(error as Error);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user);
  });

  passport.deserializeUser((user: SessionUser, done) => {
    done(null, user);
  });
}
