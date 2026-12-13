STUDY HUB - Supabase edition (accounts + live multiplayer)

1. supabase.com -> New project (free). Wait until it is ready.
2. SQL Editor -> New query -> paste schema.sql -> Run.
3. Authentication -> Providers -> Email: keep enabled. For easy signup turn OFF "Confirm email".
4. Project Settings -> API: copy the Project URL and the anon public key into config.js
   (never use the service_role key).
5. Upload this whole folder to GitHub Pages / Netlify / Cloudflare Pages (HTTPS), or test locally:
   python -m http.server 8000  ->  http://localhost:8000
6. Authentication -> URL Configuration: add your site address as Site URL.
7. Everyone opens the same address, signs up, picks a username, and meets in the same rooms.
   Install on phones/PCs like the offline version (Add to Home Screen / Install app).

Notes: chat is live only (not stored). Friends are saved in each profile. If config.js is not filled in, the app runs in offline guest mode.
