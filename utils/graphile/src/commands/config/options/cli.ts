import type { ArgsFromOptions, Argv } from "graphile-config/cli";

const MODES = ["gfm", "docusaurus"] as const;
export type Mode = (typeof MODES)[number];

export const command = "options [scope]";

export const description = "Output the options your config may contain";

export function options(yargs: Argv) {
  return yargs
    .example(
      "$0",
      "Read graphile.config.ts and determine the configuration options available",
    )
    .example(
      "$0 grafserv",
      "As above, but only output configuration for the grafserv scope",
    )
    .example("$0 -C myconf.ts", "Use a custom configuration path")
    .option("config", {
      alias: "C",
      type: "string",
      description: "The path to the config file",
      normalize: true,
    })
    .option("mode", {
      type: "string",
      choices: MODES,
      default: "gfm" as const,
      description: "Choose the Markdown format for callouts",
    })
    .option("skip-module", {
      type: "string",
      array: true,
      nargs: 1,
      description:
        "Skip nested options declared by this package or its @types package. Can be repeated.",
    })
    .positional("scope", {
      description: "Only include the specified scope",
      demandOption: false,
      type: "string",
    });
}
export async function run(args: ArgsFromOptions<typeof options>) {
  const { main } = await import("./main.ts");
  const text = main({
    filename: args.config,
    scope: args.scope,
    skipModules: args.skipModule,
    mode: args.mode,
  });
  console.log(text);
}
