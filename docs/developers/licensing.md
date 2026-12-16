---
title: License
description: "NGX View Builder is open source under the MIT license: the runtime, the builder, every plugin and the MCP server. No license key, no watermark, free for any use."
---

# License

**NGX View Builder is open source under the [MIT license](https://github.com/ngxviewbuilder/ngx-view-builder/blob/main/LICENSE).** The runtime, the builder, every plugin and the MCP server are free for any use, commercial and client work included. There is no license key, no watermark and nothing to buy.

The source is on GitHub at [ngxviewbuilder/ngx-view-builder](https://github.com/ngxviewbuilder/ngx-view-builder). Bugs and ideas go to its [issues](https://github.com/ngxviewbuilder/ngx-view-builder/issues).

| Package | License |
| --- | --- |
| `@ngxviewbuilder/runtime` | MIT |
| `@ngxviewbuilder/designer` | MIT |
| `@ngxviewbuilder/plugin-templates`, `@ngxviewbuilder/plugin-logic-map`, `@ngxviewbuilder/plugin-docs`, `@ngxviewbuilder/plugin-openapi`, `@ngxviewbuilder/plugin-shared` | MIT |
| `ngx-view-builder-mcp` (the MCP server) | MIT |

Every package ships the license text as `LICENSE.md`.

## What MIT lets you do

Use the packages in any application, open or closed, for yourself or for clients. Change the code, fork it, ship it inside your own product. The one condition is to keep the copyright notice and the license text with copies of the code. The software comes as it is, without warranty.

## Coming from 1.x

Before 2.0.0 the builder and some plugins asked for a license key. From 2.0.0 on nothing does:

- remove `licenseKey` from `provideNgxViewBuilderDesigner()` and from `runtimeSettings`; nothing replaces it;
- `LicenseService` and `NvbProFeatureGate` are no longer exported;
- the Logic map, Documentation and API tabs and AI access over MCP work for everyone;
- the builder no longer calls a license server. It only reaches the addresses your app configures, and the MCP server when someone presses **Connect**.

See the [changelog](https://github.com/ngxviewbuilder/ngx-view-builder/blob/main/CHANGELOG.md) for the details.

## Open-source components

NGX View Builder stands on a few open-source libraries, and we are grateful to the people who write them. They come into your project as ordinary npm dependencies of our packages, each one stays under its own license, and its license text sits in its own folder in `node_modules`.

| Component | What it does here | License | Installed with |
| --- | --- | --- | --- |
| [Jexl](https://github.com/TomFrost/Jexl) | Evaluates expressions: `visibleIf`, `expression`, `disableIf` and the other logic properties | MIT | runtime |
| [Lodash](https://lodash.com) (`lodash-es`) | Reads and writes values by path and compares them | MIT | runtime, designer |
| [CodeMirror](https://codemirror.net) (`@codemirror/*`, `@lezer/highlight`) | The code editor for JSON, expressions, templates, HTML, CSS and JavaScript, and the side by side JSON comparison | MIT | designer |
| [Prettier](https://prettier.io) | Formats code in the editor and template HTML | MIT | designer, Templates plugin |
| [tslib](https://github.com/microsoft/tslib) | TypeScript helper functions used by the compiled code | 0BSD | every Angular package |
| [Material Symbols](https://github.com/google/material-design-icons) | The built-in icons, embedded in the runtime as SVG | Apache 2.0 | runtime |

The self hosted MCP server (`ngx-view-builder-mcp`, see [AI command API](./ai-command-api)) adds four more, all MIT: the [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) for the protocol, [Express](https://expressjs.com) for HTTP, [ws](https://github.com/websockets/ws) for the connection to the builder tab, and [Zod](https://zod.dev) for checking tool arguments.

Angular, the Angular CDK and RxJS are peer dependencies, so they come from your own application, also under MIT.
