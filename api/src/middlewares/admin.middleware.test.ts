import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { adminGuard, parseAdminEmails } from './admin.middleware';

function mockRes() {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

function mockReq(overrides: Partial<Request> = {}): Request {
  return { headers: {}, ...overrides } as Request;
}

function makeToken(payload: object): string {
  // jwt.decode does not verify signatures, so any secret works here.
  return jwt.sign(payload, 'test-secret');
}

describe('parseAdminEmails', () => {
  it('returns [] for undefined', () => {
    expect(parseAdminEmails(undefined)).toEqual([]);
  });
  it('returns [] for empty string', () => {
    expect(parseAdminEmails('')).toEqual([]);
  });
  it('splits on comma and lowercases', () => {
    expect(parseAdminEmails('A@X.cz,B@Y.cz')).toEqual(['a@x.cz', 'b@y.cz']);
  });
  it('trims whitespace around entries', () => {
    expect(parseAdminEmails(' a@x.cz , b@y.cz ')).toEqual(['a@x.cz', 'b@y.cz']);
  });
  it('drops empty entries (e.g. trailing comma)', () => {
    expect(parseAdminEmails('a@x.cz,,b@y.cz,')).toEqual(['a@x.cz', 'b@y.cz']);
  });
});

describe('adminGuard', () => {
  const ORIGINAL_ENV = process.env.ADMIN_EMAILS;

  beforeEach(() => {
    process.env.ADMIN_EMAILS = 'admin@cncenter.cz,second@cncenter.cz';
  });

  afterEach(() => {
    process.env.ADMIN_EMAILS = ORIGINAL_ENV;
    vi.restoreAllMocks();
  });

  it('returns 401 when no Authorization header', () => {
    const req = mockReq();
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    adminGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'No token provided' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when Authorization header has no bearer token', () => {
    const req = mockReq({ headers: { authorization: 'Bearer' } as any });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    adminGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 403 when token decodes but has no email field', () => {
    const token = makeToken({ sub: 'user-1' });
    const req = mockReq({ headers: { authorization: `Bearer ${token}` } as any });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    adminGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid token format' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 403 when email is not in the allowlist', () => {
    const token = makeToken({ sub: 'user-1', email: 'player@cncenter.cz' });
    const req = mockReq({ headers: { authorization: `Bearer ${token}` } as any });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    adminGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Not an admin' });
    expect(next).not.toHaveBeenCalled();
  });

  it('calls next() when email is in the allowlist', () => {
    const token = makeToken({ sub: 'user-1', email: 'admin@cncenter.cz' });
    const req = mockReq({ headers: { authorization: `Bearer ${token}` } as any });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    adminGuard(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
    expect(req.user).toMatchObject({ email: 'admin@cncenter.cz' });
  });

  it('email comparison is case-insensitive', () => {
    const token = makeToken({ sub: 'user-1', email: 'Admin@CNCenter.CZ' });
    const req = mockReq({ headers: { authorization: `Bearer ${token}` } as any });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    adminGuard(req, res, next);

    expect(next).toHaveBeenCalledOnce();
  });

  it('returns 403 for every caller when ADMIN_EMAILS is empty', () => {
    process.env.ADMIN_EMAILS = '';
    const token = makeToken({ sub: 'user-1', email: 'admin@cncenter.cz' });
    const req = mockReq({ headers: { authorization: `Bearer ${token}` } as any });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    adminGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Not an admin' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 403 for every caller when ADMIN_EMAILS is unset', () => {
    delete process.env.ADMIN_EMAILS;
    const token = makeToken({ sub: 'user-1', email: 'admin@cncenter.cz' });
    const req = mockReq({ headers: { authorization: `Bearer ${token}` } as any });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    adminGuard(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
