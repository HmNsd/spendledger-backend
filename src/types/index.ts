import type { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    sub: string;
    type: string;
  };
}

export type SortOrder = 'asc' | 'desc';

export type UserSortBy = 'createdAt' | 'name' | 'email';
