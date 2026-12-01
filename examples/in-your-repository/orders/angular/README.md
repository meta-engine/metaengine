# Keep an Angular Orders client current in CI

This example starts with a committed client for `GET /orders/{id}`. Orders v2 adds a required `region` query parameter. The check reports drift, regeneration updates the client signature, and TypeScript points to the handwritten call you need to change.

Use Node.js 24.18.0 and npm. The example pins @metaengine/cli@0.1.2 in its lockfile. On first use the CLI installs the self-contained Angular runner and verifies its checksum. After npm dependencies and the runner are installed, generation and checks with local contracts work offline.

## Generate and commit

Run from this directory, or from the root of a standalone copy with the sibling Orders `fixtures` directory available for the version transition.

```sh
npm ci --ignore-scripts --no-audit --no-fund
./node_modules/.bin/metaengine init --target openapi/angular \
  --input contracts/orders.openapi.json --output src/api/generated
./node_modules/.bin/metaengine generate
./node_modules/.bin/metaengine check
npm run typecheck
git add metaengine.json contracts/orders.openapi.json src
git commit -m "Commit the Orders v1 Angular client"
```

`init` preserves the config included here. On a fresh repository it creates the same target and runner pin. Keep your caller and OpenAPI documents outside `src/api/generated`. Generation replaces that directory in full. Commit the input, config, npm lockfile and reviewed generated files together.

## Update the contract and repair the caller

```sh
cp ../fixtures/v2/openapi.json contracts/orders.openapi.json
./node_modules/.bin/metaengine check
```

The check exits `1` and reports `changed "services/orders.service.ts"`. It leaves the input, caller and existing generated files intact. Generate the new client and run the compiler.

```sh
./node_modules/.bin/metaengine generate
npm run typecheck
```

The compiler reports `TS2554: Expected 2 arguments, but got 1` in `src/orders.ts`. Update the handwritten caller to accept `region` and call `orders.getOrder(id, region)`. The `steps/orders.repaired.ts` file is the complete repaired caller.

```sh
cp steps/orders.repaired.ts src/orders.ts
./node_modules/.bin/metaengine check
npm run typecheck
```

Both commands now exit `0`. Review and commit the contract, generated service and caller changes.

## CI and pre-commit

The [GitHub workflow](.github/workflows/orders.yml) restores the lockfile, runs the [composite Action](.github/actions/check/action.yml), then compiles the caller. The Action uses the repository's installed CLI. Its `working-directory` input selects the directory containing the config and `node_modules` when the caller is in a subdirectory.

The [Azure Pipelines example](azure-pipelines.yml) runs the same commands. In Azure Repos, select the pipeline as a build validation policy for the target branch. Both CI examples restore the exact npm version in the lockfile and verify the native runner on first use.

To run the [pre-commit hook](.pre-commit-config.yaml), install pre-commit in your tool environment and run the following from the standalone repository root after npm and runner setup.

```sh
pre-commit install
pre-commit run metaengine-orders-check --all-files
```

The check exits `0` for a matching tree, `1` when generated files are changed, missing or stale, and `2` when it cannot produce a valid comparison, for example when the OpenAPI input is malformed. The workflow fails on either nonzero exit and preserves the CLI diagnostic. pre-commit returns failure and prints the underlying hook exit code. Run generation explicitly after reviewing a drift report.
