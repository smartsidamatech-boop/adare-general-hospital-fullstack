# Deploy the Adare platform to AletCloud

The repository's Dockerfile builds the React/Vite website and runs it with the
Express API in one web service. PostgreSQL runs separately as an AletCloud
managed database.

## 1. Create PostgreSQL

In AletCloud, create a PostgreSQL database in the project where the app will
run. Copy its connection string from the database details and keep it private.
The database must be reachable by the app; linking it from the app is preferred.

## 2. Create the web app

1. Connect the GitHub repository and select the branch to deploy.
2. Select the repository root containing `Dockerfile`, `server/`, and `web/`.
   Do not select the outer folder if your GitHub repository has an extra
   `ADARE-1954-main/` directory around these files.
3. Use Dockerfile-based deployment. The existing root `Dockerfile` builds the
   frontend and starts the backend; no separate static-site service is needed.
4. Create a web service. The server reads AletCloud's `PORT` value and binds
   to `0.0.0.0`; AletCloud provides HTTPS for the app domain.

## 3. Add app environment variables

Set these in the app's server-side environment configuration:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Connection string for the managed PostgreSQL database |
| `JWT_SECRET` | Unique random secret, at least 32 characters |
| `REFRESH_TOKEN_SECRET` | A different unique random secret, at least 32 characters |
| `SECURE_COOKIES` | `1` |
| `PUBLIC_BASE_URL` | The app's public HTTPS URL |

Do not prefix server secrets with `VITE_` or commit them to the repository.
`PORT` is supplied by AletCloud. On startup, the API validates its configuration
and applies pending SQL migrations automatically.

Optional integrations such as SMTP and Gemini can be configured later using
the corresponding server environment variables in `server/.env.example`.

## 4. Deploy and verify

Deploy the app and check its build/runtime logs. When it is live, open:

- `https://<your-app-domain>/` for the website
- `https://<your-app-domain>/api/health` for the API/database health check
- `https://<your-app-domain>/api/docs/openapi.json` for the API schema

Create the first administrator only after the first successful deployment has
applied the migrations. The admin script can run from a trusted machine:

1. Temporarily enable public database access in AletCloud and copy the database
   connection string. Keep this access window short.
2. From the repository root, install the server dependencies with
   `npm.cmd ci --prefix server` in Windows PowerShell; on macOS/Linux, use
   `npm ci --prefix server`.
3. In PowerShell, set the connection string and the same long secrets used by
   the app, then run the script:

   ```powershell
   $env:DATABASE_URL = "<managed PostgreSQL connection string>"
   $env:JWT_SECRET = "<the app's JWT_SECRET>"
   $env:REFRESH_TOKEN_SECRET = "<the app's REFRESH_TOKEN_SECRET>"
   node .\server\scripts\create-admin.js admin "Hospital Administrator"
   ```

4. Save the generated password securely, then disable public database access.

Do not seed development accounts in production.

## Persistence warning

AletCloud app filesystems are replaced on each deploy or restart. This app
currently writes uploaded leadership/doctor images and procurement/research
documents to local disk. The database is persistent, but those uploaded files
are not. Do not upload production documents or depend on CMS-uploaded images
until object storage is integrated. For persistent local uploads today, deploy
with Docker Compose on a server with persistent Docker volumes and backups.

## Updating the deployment

Push changes to the connected branch; AletCloud builds a new image from the
Dockerfile and deploys it. Database migrations run when the new API starts.
Before risky schema changes, take a database backup using the managed database
backup controls. Keep the existing app environment values intact across
releases.
