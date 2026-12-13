# Configuration

Configuration for Ruru is managed via a [Graphile Config
preset](https://star.graphile.org/graphile-config/preset), and uses the `ruru`
scope:

```ts title="graphile.config.ts"
import type {} from "ruru";

const preset: GraphileConfig.Preset = {
  ruru: {
    /* options here */
  },
};

export default preset;
```

## Reference

<!-- START:OPTIONS:ruru -->

```ts
{
  clientConfig?: RuruClientConfig;
  enableProxy?: boolean;
  endpoint?: string;
  htmlParts?: {
    metaTags?: string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined;
    titleTag?: string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined;
    ... 5 more ...;
    bodyInitScript?: string | ... 1 more ... | undefined;
  };
  port?: number;
  staticPath?: string;
  subscriptionEndpoint?: string;
  subscriptions?: boolean;
}
```

### ruru.clientConfig

Type: `RuruClientConfig | undefined`

Options serialized as JSON and sent to the browser.

#### ruru.clientConfig.debugTools

:::danger Experimental

Still in development, behaviour may not be complete, may be buggy, and may be changed or removed in any release.

:::

Type: `("explain" | "plan")[] | undefined`

The list of debug tools available to the user.

- `explain` - output the SQL executed
- `plan` - output the plan executed

#### ruru.clientConfig.eventSourceInit

Type: `RuruEventSourceInit | undefined`

Will be passed to `new EventSource(url, eventSourceInit)`.

Per the specification, the only option is `withCredentials`; however, some
implementations support additional options. For example:

- `reconnectInterval: 1000`
- `maxReconnectAttempts: 3`

### ruru.enableProxy

Type: `boolean | undefined`

### ruru.endpoint

Type: `string | undefined`

The URL to the GraphQL endpoint. (http:// or https://)

### ruru.htmlParts

Type:

```ts
{
  metaTags?: string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined;
  titleTag?: string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined;
  ... 5 more ...;
  bodyInitScript?: string | ... 1 more ... | undefined;
} | undefined
```

Override the HTML parts used to build the Ruru page.

#### ruru.htmlParts.metaTags

Type: `string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined`

Tags in the HTML `<head>` that set the character encoding and preload
the Ruru module by default.

#### ruru.htmlParts.titleTag

Type: `string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined`

The `<title>...</title>` tag to include in the HTML page.

#### ruru.htmlParts.styleTags

Type: `string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined`

`<style>` tags in the head of the HTML (or `<link rel="stylesheet" ... />`
if you prefer)

#### ruru.htmlParts.configScript

Type: `string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined`

`<script>` tag before all others that sets RURU_CONFIG.

#### ruru.htmlParts.headerScripts

Type: `string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined`

Scripts in the HTML `<head>`. The default script configures Monaco's
web workers for the editor, JSON and GraphQL.

#### ruru.htmlParts.bodyContent

Type: `string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined`

Any non-`<script>` tags to put in the `<body>` tag - you _must_ ensure
that this contains `<div id="ruru-root"></div>` for Ruru to be mounted into.

#### ruru.htmlParts.bodyScripts

Type: `string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined`

Scripts after `bodyContent`. The default script applies the saved layout
and theme to the loading screen.

#### ruru.htmlParts.bodyInitScript

Type: `string | ((original: string, clientConfig: BakedRuruClientConfig, serverConfig: RuruConfig, htmlParts: RuruHTMLParts, key: keyof RuruHTMLParts) => string) | undefined`

The final script in the HTML `<body>`. By default it imports `ruru.js`
and mounts Ruru in `#ruru-root`. Replace this script to load a custom
bundle.

### ruru.port

Type: `number | undefined`

The port for `ruru` CLI to listen on.

### ruru.staticPath

Type: `string | undefined`

Ruru's static assets must be served for Ruru to work. Pass the URL to the
root of this folder; it must end in a slash. Defaults to
`https://unpkg.com/ruru@${version}/static/` in most places, though the CLI
defaults to `/ruru-static/` since it serves its own files.

### ruru.subscriptionEndpoint

Type: `string | undefined`

The URL to the GraphQL subscriptions endpoint. (ws:// or wss://)

### ruru.subscriptions

Type: `boolean | undefined`

<!-- END:OPTIONS:ruru -->
