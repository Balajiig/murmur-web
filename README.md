# Murmur web

The Next.js frontend for Murmur, the social media planning, publishing and automation platform by YBOne Strategic Solutions Private Limited. The backend is a separate FastAPI service.

## Run it

You need Node 24 (`nvm use` reads `.nvmrc`).

```bash
npm install
cp .env.example .env.local
npm run dev:mock
```

Open http://localhost:3000/login. In mock mode the app needs no backend.

| Mock login | Role |
| --- | --- |
| `demo@murmur.test` / `murmur-demo` | Owner |
| `editor@murmur.test` / `murmur-demo` | Editor, whose posts need approval |

Mock data lives in the browser tab, so closing the tab resets it. Emails, such as password reset links, are printed in the terminal.

## Connect FastAPI

In `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_API_MOCKING=disabled
```

Set `API_URL` too if the Next.js server reaches FastAPI at another address than browsers do. FastAPI has to allow this site's origin (CORS), because the browser calls it directly with a bearer token.

### API types

`src/lib/api/schema.d.ts` is generated. Do not edit it.

```bash
npm run api:types            # from FastAPI running on port 8000
npm run api:types:proposed   # from contract/openapi.yaml
```

`contract/openapi.yaml` is what this frontend expects. Its endpoints come from the product brief, except the ones below.

### To confirm with backend

| Endpoint or field | Why the frontend needs it |
| --- | --- |
| `POST /auth/forgot-password` | Emails a password reset link |
| `POST /auth/reset-password` | Sets the new password |
| `POST /auth/verify-email` | Confirms an email address after signup |
| `GET /notifications` | Fills the bell menu |
| `GET /platforms/limits` | Caption and media limits. The brief asks for limits set by the backend |
| `Me.email_verified` | Shows the "confirm your email" notice |
| `Workspace.approval_required` | Switches the approval step on |
| `Post.base_caption` | Keeps the shared caption when a draft is reopened |
| `PATCH /posts/{id}` with `variants` | Saves a post and all its variants in one request |
| `POST /variants/{id}/ai-adapt` body | Sends the base caption to rewrite |
| Publish now | Saves the variant as `scheduled` with `scheduled_at` set to the current time. There is no separate endpoint |
| Approving a post | `PATCH /variants/{id}` from `pending_approval` to `scheduled`. The backend must refuse this for editors |
| Media limits | The defaults in `src/lib/platforms.ts` apply until the backend sends its own. Check Instagram's aspect ratio and video length and LinkedIn's image count before launch |

## Checks

```bash
npm run lint
npm run build
npm test                # unit tests: time zones and composer rules
npm run test:e2e        # browser tests in dev mode, with mocks
npm run test:e2e:prod   # the same tests on a production build
```

The browser tests use your installed Google Chrome. In dev mode they use the server on port 3000 if one is running, and it must have been started with `npm run dev:mock`. If yours runs on another port, set it: `E2E_PORT=3001 npm run test:e2e`.

## Deploying

The site runs on Azure Static Web Apps: `murmur-web-prod`, in the resource group `murmur-rg`. Pushing to `main` builds and deploys it, through `.github/workflows/azure-static-web-apps.yml`.

To deploy by hand, open the repository on GitHub, choose Actions, then "Deploy to Azure Static Web Apps", then "Run workflow". Or run `gh workflow run azure-static-web-apps.yml`.

Azure has to build the app itself. Uploading a local `.next` folder with the SWA CLI does not work for a Next.js app that has a server.

**Deployment token.** It is the GitHub Actions secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. If it is reset in Azure, set the secret again.

**Environment variables.** Set each one in both places, then deploy again:

- in the workflow file, where the build reads it. `NEXT_PUBLIC_*` values are fixed at build time
- in Azure, under the Static Web App's "Environment variables", where the running server reads it

The site currently runs on mock data. To connect FastAPI, set `NEXT_PUBLIC_API_MOCKING` to `disabled` and add `NEXT_PUBLIC_API_URL` and `API_URL`.

**Domain.** DNS is at GoDaddy. `www.get-murmur.com` is a CNAME to `red-meadow-0e5331400.5.azurestaticapps.net` and is the default domain. `get-murmur.com` forwards to it.

## Known issues

- **Prefetch 404 in Next 16.5.2.** The browser console sometimes shows a 404 for an address such as `/app/flows?_rsc=...`. Next loads pages in the background before they are clicked, and `next start` sometimes answers that request with a 404 although the page exists. The page still opens normally when clicked. It happens with mocks on and off, and the files it needs are present, so the cause appears to be Next's server cache. Nothing to fix here. Check again after upgrading Next.
