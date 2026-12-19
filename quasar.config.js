/* eslint-env node */

// https://v2.quasar.dev/quasar-cli-vite/quasar-config-js

import { configure } from "quasar/wrappers";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";

export default configure(function () {
  return {
    // https://v2.quasar.dev/quasar-cli-vite/boot-files
    boot: ["axios", "vue-query"],

    css: ["app.scss"],

    extras: [
      "roboto-font",
      "material-icons",
    ],

    build: {
      target: {
        browser: ["es2019", "edge88", "firefox78", "chrome87", "safari13.1"],
        node: "node16",
      },

      vueRouterMode: "history",

      env: {
        VITE_PUBLIC_URL: process.env.VITE_PUBLIC_URL,
      },

      vitePlugins: [
        AutoImport({
          imports: ['vue', 'vue-router', 'pinia'],
          dts: false,
        }),
        Components({
          dirs: ['src/components', 'src/layouts'],
          extensions: ['vue'],
          dts: false,
        })
      ]
    },

    devServer: {
      host: '0.0.0.0',
      port: 8081, // frontend-isp usa el 8080
      open: true,

      /*
        /_admin se pasa al servicio storage-isp local: el panel pide todo a su mismo
        origen y no hace falta CORS.
      */
      proxy: {
        '/_admin': {
          target: 'http://localhost:9000',
          changeOrigin: true,
        },
      },
    },

    framework: {
      config: { dark: true },
      lang: 'es',
      plugins: ["Notify", "Dialog", "Loading", "Screen"],
    },

    animations: [],
  };
});
