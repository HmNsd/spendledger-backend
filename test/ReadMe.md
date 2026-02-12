# Auth Controller Tests

Production-grade controller tests for the authentication layer, focused on behavioral correctness, isolation, and determinism.
## Stack
- Jest
- Supertest
- Express
- TypeScript

## What’s Mocked
- `auth.service` — no DB or business logic
- `jwt` utils — no crypto / env coupling
- `cookies` utils — no HTTP side effects

## Coverage
- `/auth/signup`
- `/auth/signin`
- `/auth/refresh`
- `/auth/signout`
- `/auth/forgot-password`
- `/auth/reset-password`


