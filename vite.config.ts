import tailwindcss from "@tailwindcss/postcss";
import { fileURLToPath } from "node:url";
import vinext from "vinext";
import { defineConfig, type PluginOption, type UserConfig } from "vite";

const tailwindAlias = fileURLToPath(
  new URL("./node_modules/tailwindcss/index.css", import.meta.url),
);

export default defineConfig(async (): Promise<UserConfig> => {
  const postcssPlugins = [tailwindcss()] as NonNullable<
    NonNullable<UserConfig["css"]>["postcss"]
  > extends { plugins?: infer P }
    ? P
    : never;

  if (process.env.VERCEL === "1" || process.env.NITRO_PRESET) {
    const { nitro } = await import("nitro/vite");
    const plugins: PluginOption[] = [
      vinext(),
      nitro({ preset: process.env.NITRO_PRESET || "vercel" }),
    ];
    return {
      css: { postcss: { plugins: postcssPlugins } },
      resolve: {
        alias: {
          tailwindcss: tailwindAlias,
          "cloudflare:workers": fileURLToPath(
            new URL("./db/vercel-bindings.ts", import.meta.url),
          ),
        },
      },
      plugins,
    };
  }

  return {
    css: { postcss: { plugins: postcssPlugins } },
    resolve: {
      alias: {
        tailwindcss: tailwindAlias,
        "cloudflare:workers": fileURLToPath(
          new URL("./db/local-bindings.ts", import.meta.url),
        ),
      },
    },
    optimizeDeps: {
      include: ["@radix-ui/react-popover"],
    },
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: true,
    },
    plugins: [vinext()],
  };
});
