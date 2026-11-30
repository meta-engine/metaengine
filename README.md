# MetaEngine

Generate clients from local API contracts and check for drift in CI with the version-pinned MetaEngine CLI.

The [Angular Orders walkthrough](examples/in-your-repository/orders/angular/README.md) shows how to generate a client, detect a contract change and repair the caller. It includes GitHub Actions, Azure Pipelines and pre-commit examples.

Use the repository's installed CLI with the reusable Action at `meta-engine/metaengine/.github/actions/check@v0.1.1`.

The JavaScript CLI and runner cache use the MIT License. The native generation engine is proprietary and downloads separately. [MetaEngine software licenses](https://www.metaengine.eu/terms#software-licenses)

Report suspected vulnerabilities through the private channel in [SECURITY.md](SECURITY.md).
