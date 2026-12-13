import type { RuruProps } from "ruru-types";

/**
 * The parts of the HTML page created to serve Ruru. Create the defaults via
 * `makeHTMLParts()` and then customize them as you see fit.
 */
export interface RuruHTMLParts {
  /**
   * Tags in the HTML `<head>` that set the character encoding and preload
   * the Ruru module by default.
   */
  metaTags: string;

  /**
   * The `<title>...</title>` tag to include in the HTML page.
   */
  titleTag: string;

  /**
   * `<style>` tags in the head of the HTML (or `<link rel="stylesheet" ... />`
   * if you prefer)
   */
  styleTags: string;

  /**
   * `<script>` tag before all others that sets RURU_CONFIG.
   */
  configScript: string;

  /**
   * Scripts in the HTML `<head>`. The default script configures Monaco's
   * web workers for the editor, JSON and GraphQL.
   */
  headerScripts: string;

  /**
   * Any non-`<script>` tags to put in the `<body>` tag - you _must_ ensure
   * that this contains `<div id="ruru-root"></div>` for Ruru to be mounted into.
   */
  bodyContent: string;

  /**
   * Scripts after `bodyContent`. The default script applies the saved layout
   * and theme to the loading screen.
   */
  bodyScripts: string;

  /**
   * The final script in the HTML `<body>`. By default it imports `ruru.js`
   * and mounts Ruru in `#ruru-root`. Replace this script to load a custom
   * bundle.
   */
  bodyInitScript: string;
}

export interface RuruClientConfig
  extends Pick<
    RuruProps,
    | "debugTools"
    | "editorTheme"
    | "forcedTheme"
    | "defaultTheme"
    | "initialHeaders"
    | "defaultHeaders"
    | "defaultQuery"
    | "initialQuery"
    | "responseTooltip"
    | "maxHistoryLength"
    | "initialVariables"
    | "schemaDescription"
    | "inputValueDeprecation"
    | "showPersistHeadersSettings"
    | "isHeadersEditorEnabled"
    | "className"
    | "eventSourceInit"
  > {}

export interface BakedRuruClientConfig extends RuruClientConfig {
  staticPath: string;
  endpoint?: RuruProps["endpoint"];
  subscriptionEndpoint?: RuruProps["subscriptionEndpoint"];
}

export interface RuruConfig {
  /**
   * Ruru's static assets must be served for Ruru to work. Pass the URL to the
   * root of this folder; it must end in a slash. Defaults to
   * `https://unpkg.com/ruru@${version}/static/` in most places, though the CLI
   * defaults to `/ruru-static/` since it serves its own files.
   */
  staticPath?: string;

  /**
   * The port for `ruru` CLI to listen on.
   */
  port?: number;

  /**
   * The URL to the GraphQL endpoint. (http:// or https://)
   */
  endpoint?: string;

  /**
   * The URL to the GraphQL subscriptions endpoint. (ws:// or wss://)
   */
  subscriptionEndpoint?: string;

  subscriptions?: boolean;
  enableProxy?: boolean;

  /**
   * Override the HTML parts used to build the Ruru page.
   */
  htmlParts?: {
    [K in keyof RuruHTMLParts]?:
      | string
      | ((
          original: string,
          clientConfig: BakedRuruClientConfig,
          serverConfig: RuruConfig,
          htmlParts: RuruHTMLParts,
          key: keyof RuruHTMLParts,
        ) => string);
  };

  /** Options serialized as JSON and sent to the browser. */
  clientConfig?: RuruClientConfig;
}
