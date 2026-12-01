# Offline generation and drift checks

Use this route for a repository that pins the flagship CLI `@metaengine/cli@0.1.2`. The CLI requires Node.js 18.17 or later. The native Angular runner is self-contained and distributed separately for each supported platform.

## Prepare while connected

For a new npm-based project, install the exact CLI as a development dependency after the release is available. In an existing project, use its lockfile and confirm the installed version is `0.1.2`.

```sh
npm install --save-dev --save-exact @metaengine/cli@0.1.2
```

Keep the project's existing `metaengine.json`. To set up a new Angular target, use the project's local OpenAPI contract and an output directory reserved for generated code. For example:

```sh
node ./node_modules/@metaengine/cli/bin/metaengine.js init --target openapi/angular --input contracts/orders.openapi.json --output src/api/generated
```

Run `generate` while connected to populate the per-user cache with the matching native runner. The CLI downloads and checks the runner's SHA-256 on first use. Keep the installed CLI, its dependencies and the populated runner cache in place. The OpenAPI input and every reference it uses must be local.

## Work offline

Run the installed CLI from the project directory.

```sh
node ./node_modules/@metaengine/cli/bin/metaengine.js generate
node ./node_modules/@metaengine/cli/bin/metaengine.js check
```

Generation replaces the configured output tree. The check leaves the checkout untouched and exits with 0 for a match, 1 for drift, or 2 for failure. Review the generated changes and build the project's callers.
