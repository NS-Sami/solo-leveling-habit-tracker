# Deploy to Vercel and sync your devices

GitHub stores the app code. Vercel builds and serves the website. Supabase stores your account and progress. Once set up, you can close your laptop and use the tracker from your phone.

## 1. Protect your existing progress

Open the original tracker in the browser and at the address you used before. Choose **Settings → Data & Backups → Export JSON**. Save the file privately outside the repository. Keep the old browser data until you verify the transfer.

## 2. Prepare Supabase

If you already sync to Supabase, reuse that project and account. For a new project, open the [dashboard](https://supabase.com/dashboard), create a project, then open **SQL Editor → New query**. Paste the entire [migration](../supabase/migrations/0001_init.sql) and click **Run**. Check that `quests`, `completions`, `day_meta` and `user_settings` have row level security enabled. Keep the email sign-in provider enabled.

Copy your project URL from **Connect** and the [publishable key](https://supabase.com/docs/guides/api/api-keys) from **Settings → API Keys**. Both values will be visible in the browser. Never enter the database password, a secret key or a service role key in this app.

## 3. Push the prepared files to GitHub

From the repository root, review the changes and run these commands once if the setup is still local.

```sh
git status --short
git add .gitignore README.md docs/DEPLOYMENT.md docs/VERCEL.md scripts/e2e-cloud.mjs vercel.json vite.config.ts
git diff --cached --stat
git commit -m "Prepare Vercel deployment with Supabase sync"
git push origin main
```

## 4. Deploy

1. Sign in to [Vercel](https://vercel.com/new) with GitHub. Import **NS-Sami/solo-leveling-habit-tracker**. Leave the root at the repository root and use **main** for production.
2. Use Node.js 22.x to match this project. [vercel.json](../vercel.json) selects Vite, runs `npm ci` and `npm run build`, and serves `dist`. The local `npm run deploy` command targets Cloudflare.
3. Add both environment variables for **Production**. Leave the tracked [config file](../public/config.js) unchanged. Keep Vercel system environment variables enabled so the build can detect production.

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | Your project address in the form `https://PROJECTREF.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | The complete key beginning with `sb_publishable_` |

4. Click **Deploy**. Copy the stable production domain from the project, for example `https://your-tracker.vercel.app/`. Use that same URL on every device. Unconfigured preview builds use local storage. Avoid using them for daily tracking.
5. In Supabase **Authentication → URL Configuration**, set **Site URL** to that production URL and add the same exact URL including the trailing slash to **Redirect URLs**. Save before creating an account. See [redirect settings](https://supabase.com/docs/guides/auth/redirect-urls).

## 5. Sign in and verify

1. On your laptop, create an account using your Supabase team email and confirm it if prompted. [Built-in email delivery](https://supabase.com/docs/guides/auth/auth-smtp) is limited to team addresses. Configure custom SMTP for other addresses. For a personal tracker, you can disable new signups after confirming your account.
2. If moving local history to a **fresh account**, sign in and use **Settings → Data & Backups → Restore JSON** once. This replaces all account data across devices. Skip it if your history is already synced. A different domain cannot read your original browser storage.
3. Check a quest and wait for **Saved**. On your phone open the same URL and sign in with the same account. Use **Settings → Account → Sync now** if needed. Confirm the quest and your history appear. Make another change on the phone, wait for **Saved**, then sync on the laptop.
4. Install from Chrome's menu on Android or Safari's **Share → Add to Home Screen** on iPhone. Sign in again if asked. Offline changes queue locally. Reconnect and wait for **Saved** before clearing browser data or switching devices.

## Updates and troubleshooting

- Push code changes to `main` to trigger a new deployment. Daily checkmarks sync through Supabase without any Git commands. Keep occasional private JSON backups.
- If you see **This device only**, choose **Settings → Account → Sign in or create account**. If that option is missing, check the production URL and variables, redeploy after any variable changes, then close and reopen the app.
- If a build fails, check the two values for swapped fields, quotes or a dashboard URL. The build checks their format. Only signing in and syncing verifies that they match a working project.
- If sign-in works but sync fails, check that the migration ran in the same project and that its Data API is enabled. Keep row level security on.
