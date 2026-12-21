# The Random Hangout

## Deploy
1. Push this folder to a GitHub repo and import it in Vercel (framework preset: Other).
2. In the project, open Storage and add a Neon Postgres database (this sets DATABASE_URL).
3. In Settings > Environment Variables add GROUP_CODE (for friends) and HOST_CODE (for hosts). Make them long and different.
4. Redeploy.

Friends sign in with their name, their own PIN and the group code. Hosts use the host code.
