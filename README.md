# Sinus
ECG learning app. Live at sinus.citrusgrove.dev.

- `site/`: the finished app, exactly what Cloudflare serves. A push to `main` puts it live through Cloudflare (Worker `sinus`).
- `site/real/`: 6,348 real ECGs from open databases (sources and licences are shown in the app).
- `app/`: the source it is built from. See `app/README.md`.

To go back to an earlier version: Cloudflare, Worker `sinus`, Deployments, pick the earlier one, Rollback.
