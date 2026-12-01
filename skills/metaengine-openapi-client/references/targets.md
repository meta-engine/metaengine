# Pinned local generators

Keep the package version and generator options with the contract so a later run can reproduce the client.

## Angular

Package `@metaengine/openapi-angular` **1.5.0**. It needs Node.js 18 or later, npm, a .NET SDK resolvable by `dotnet --version` and the .NET 8 runtime. The wrapper checks the SDK and the generator uses the .NET 8 runtime.

```sh
npx --yes @metaengine/openapi-angular@1.5.0 <spec-file> <output-dir>
```

The first invocation downloads the npm package and its dependencies. Run `npx @metaengine/openapi-angular@1.5.0 --help` for the options supported by this version, including `--include-tags`, `--documentation`, `--inject-function`, `--http-resource` and `--clean`.

## C# HttpClient

Package `MetaEngine.CSharp.OpenApi.HttpClient.Tool` **1.1.0** on NuGet. Installing needs a .NET SDK and running needs the .NET 8 runtime.

```sh
dotnet new tool-manifest
dotnet tool install MetaEngine.CSharp.OpenApi.HttpClient.Tool --version 1.1.0
dotnet tool run metaengine-openapi-csharp-httpclient <spec-file> <output-dir> <RootNamespace>
```

Run `dotnet new tool-manifest` only when creating a repository-local tool manifest. Use the existing manifest when one is already present. Installation downloads the pinned package from NuGet. Other maintainers can run `dotnet tool restore` to install the versions in the manifest.

For a one-off generation, run `dotnet tool install --tool-path <dir> MetaEngine.CSharp.OpenApi.HttpClient.Tool --version 1.1.0` and invoke `<dir>/metaengine-openapi-csharp-httpclient`. Run the pinned executable with `--help` for options such as `--service-suffix`, `--documentation` and `--clean`.
