# The Random Hangout

A group event-planning web app for coordinating hangouts, guests, contributions, expenses and group conversations.

## Production routes

The production app is available at [https://the-random-hangout.vercel.app](https://the-random-hangout.vercel.app).

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/signin` | Google sign-in, create a group, or join with an invitation code |
| `/dashboard` | The currently selected group's workspace |

Users can belong to more than one group. After signing in, selecting or creating a group opens its dashboard. Group switching returns to `/signin`, where another group can be selected.

The header logo follows the current session: it opens `/dashboard` when a group is selected and the public landing page (`/`) when no group is selected.

The former `/homepage` route is retained for compatibility and resolves to the appropriate canonical app route (`/signin` or `/dashboard`). The public landing page remains at `/`.

## Sign-in and invitations

1. Open the public landing page and continue to sign in, or visit `/signin` directly.
2. Sign in with Google.
3. Create a group, or join an existing group using its invitation code.
4. Hosts can copy a readable game-themed code (three distinct words and two digits) or a link that pre-fills the code on the sign-in screen.
5. Invitation codes expire after 14 days. Hosts can replace a code; previously issued codes and links continue working until their original expiry.
6. Existing HANG-format codes and high-entropy invitation links remain supported until they expire. Join attempts are rate-limited server-side to 20 attempts per account in a 15-minute window.

## Google OAuth configuration

Configure the Google OAuth client used by the app in Google Cloud Console:

- **Authorized JavaScript origin:** `https://the-random-hangout.vercel.app`
- **Authorized redirect URI:** `https://the-random-hangout.vercel.app/api/auth-v2`

Set Vercel's `APP_URL` production environment variable to `https://the-random-hangout.vercel.app`. The OAuth callback is derived from `APP_URL`; it is not the landing-page or sign-in URL. Redeploy after changing environment variables.

## Deploy

1. Import this repository into Vercel with the framework preset set to **Other**.
2. Connect a Neon Postgres database and configure `DATABASE_URL`.
3. Configure the Google OAuth client credentials and `APP_URL` in Vercel environment variables.
4. Add the authorized JavaScript origin and redirect URI above to the matching Google OAuth client.
5. Redeploy after environment-variable changes.

## Validation

GitHub Actions runs JavaScript syntax checks, inline application-script checks, and the Node.js test suite on pushes and pull requests to `main`. CodeQL runs security analysis on the repository.
