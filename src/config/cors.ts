import type { CorsOptions } from 'cors';

if (!process.env['FRONTEND_URL']) {
  throw new Error('FRONTEND_URL is not defined');
}

export const corsConfig: CorsOptions = {
  origin: process.env['FRONTEND_URL'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
};
