# Deployment

## Vercel

1. Push `main`.
2. Import `devtechedge/monsoon-shrine-3d` in Vercel team `devtechedge1`.
3. Framework preset `nextjs`. Node 22. Install `npm ci`. Build `next build`. No required environment variables. No paid backend.
4. Disable Vercel Authentication (`ssoProtection: null`) for a public demo.
5. Confirm `gitProviderOptions.createDeployments` enabled; production branch `main`.
6. Confirm production alias READY + HTTP 200; confirm no login wall.
7. No `output: "standalone"` on Vercel; `next build`; no post-build copy.

Static-style deploy; fully procedural; no external 3D assets; no runtime network requests.

## Local production

```bash
npm ci
npm run build
npm run start
```
