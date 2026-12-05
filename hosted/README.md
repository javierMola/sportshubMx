# Sport-O-Hub hosted beta

The beta uses a separate Worker and D1 database. The personal Worker continues to use `wrangler.toml`.

For a new hosted deployment, copy `wrangler.hosted.example.toml` to `wrangler.hosted.toml`. Set your Worker name and create a D1 database with `npx wrangler d1 create <database-name>`. Put its name and ID in the configuration. Run the migrations and deployment from the repository root. Set `HOSTED_PROFILE_KEY` as a Worker secret using `npx wrangler secret put HOSTED_PROFILE_KEY --config wrangler.hosted.toml`.

```sh
npm test
npx wrangler d1 migrations apply PROFILES --remote --config wrangler.hosted.toml
npx wrangler deploy --config wrangler.hosted.toml --keep-vars
```

Existing install URLs keep working across deployments. Keep the `HOSTED_PROFILE_KEY` secret in place. It encrypts profile URLs and is required to read the existing database. Keep an encrypted recovery copy of the key in the operator’s secret manager.

Users can update their selection or replace their upstream manifest using the management link. Deleting a profile revokes its install link. Manifest requests contain the current selection each time Nuvio checks for changes.
