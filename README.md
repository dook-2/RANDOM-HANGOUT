# The Random Hangout

A group event-planning web app for coordinating hangouts, guests, contributions, expenses and group conversations.

## Sign-in and invitations
1. Open the deployed app and sign in with Google.
2. Create a group, or join an existing group using its invitation code.
3. Hosts can copy either the readable invitation code or a link that pre-fills the code on the sign-in screen.
4. Invitation codes expire after 14 days. Hosts can regenerate a code to invalidate the previous invitation.
5. Existing high-entropy invitation links remain supported during the transition.

## Deploy
1. Import this repository into Vercel with the framework preset set to **Other**.
2. Connect a Neon Postgres database and configure `DATABASE_URL`.
3. Configure the Google OAuth client credentials and the app's `APP_URL` in Vercel environment variables.
4. Redeploy after environment-variable changes.

## Validation
GitHub Actions runs JavaScript syntax checks, inline application-script checks, and the Node.js test suite on pushes and pull requests to `main`.
