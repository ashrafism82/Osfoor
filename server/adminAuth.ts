import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { storage } from './storage';

// Session duration: 7 days
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

export interface AdminSession {
  id: string;
  adminUserId: number;
  expiresAt: Date;
}

export interface AuthenticatedRequest extends Request {
  adminUser?: {
    id: number;
    fullName: string;
    email: string;
    role: string;
    profilePhotoUrl?: string;
  };
}

// Create admin session
export async function createAdminSession(adminUserId: number): Promise<string> {
  const sessionId = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION);
  
  await storage.createAdminSession({
    id: sessionId,
    adminUserId,
    expiresAt
  });
  
  return sessionId;
}

// Verify admin session
export async function verifyAdminSession(sessionId: string): Promise<any | null> {
  if (!sessionId) return null;
  
  const session = await storage.getAdminSession(sessionId);
  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await storage.deleteAdminSession(sessionId);
    }
    return null;
  }
  
  const adminUser = await storage.getAdminUser(session.adminUserId);
  if (!adminUser || !adminUser.isActive) {
    await storage.deleteAdminSession(sessionId);
    return null;
  }
  
  return adminUser;
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

// Verify password
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

// Middleware to require admin authentication
export async function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const sessionId = req.cookies?.admin_session;
  
  if (!sessionId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  const adminUser = await verifyAdminSession(sessionId);
  if (!adminUser) {
    res.clearCookie('admin_session');
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
  
  req.adminUser = adminUser;
  next();
}

// Middleware to check if user has required role permissions
export function requireRole(allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.adminUser) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (!allowedRoles.includes(req.adminUser.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
}

// Clean up expired sessions
export async function cleanupExpiredSessions(): Promise<void> {
  await storage.cleanupExpiredAdminSessions();
}

// Auto-cleanup expired sessions every hour
setInterval(cleanupExpiredSessions, 60 * 60 * 1000);