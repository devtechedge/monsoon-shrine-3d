# Security

Monsoon Shrine is a static-style, fully procedural client-side web app. No backend, no auth, no database, no payments, no secrets, no user data collected or stored, no cookies, no runtime network requests, no external 3D asset downloads, no required environment variables. No injection surface beyond standard React escaping; no `dangerouslySetInnerHTML`. Hosting on Vercel with SSO protection disabled for a public demo is intentional; no sensitive data is exposed. Dependencies are locked; `npm audit` should be run periodically. Report issues privately to the repository owner.
