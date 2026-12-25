# Isolated staging QA

This branch is reserved for non-production QA against the Neon `random-hangout-staging` branch.

- Do not merge this branch into `main`.
- Vercel Preview uses branch-specific `DATABASE_URL`, `SESSION_KEY`, and `APP_URL` values.
- Never add production credentials or real user data.
- Preview OAuth callback URI to register in the Google OAuth client:
  `https://random-hangout-git-qa-random-hangout-staging-dan-i.vercel.app/api/auth-v2`
- Authenticated Google OAuth testing remains blocked until that exact redirect URI is authorised in Google Cloud Console.
