# Isolated staging QA

This branch is reserved for non-production QA against the Neon `random-hangout-staging` branch.

- Do not merge this branch into `main`.
- Vercel Preview uses a branch-specific `DATABASE_URL` and `SESSION_KEY`.
- Never add production credentials or real user data here.
- Authenticated Google OAuth testing requires the preview callback URL to be registered in the Google OAuth client.
