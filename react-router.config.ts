import type { Config } from "@react-router/dev/config";
import { CHEMINS_PRE_RENDUS } from "./src/lib/pages-publiques";

export default {
  appDirectory: "src",
  // Application monopage : seules les pages publiques indexables sont pré-rendues, chacune en français et en anglais.
  ssr: false,
  prerender: CHEMINS_PRE_RENDUS,
} satisfies Config;
