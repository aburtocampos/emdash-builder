import { definePlugin } from "emdash";

const ID = "emdash-builder";
const VERSION = "0.1.0";

export function emdashBuilder(options = {}) {
  return {
    id: ID,
    version: VERSION,
    format: "native",
    entrypoint: "@aburto/emdash-builder",
    adminEntry: "@aburto/emdash-builder/admin",
    options,
  };
}

export function createPlugin(options = {}) {
  return definePlugin({
    id: ID,
    version: VERSION,
    options,
    admin: {
      entry: "@aburto/emdash-builder/admin",
      pages: [{ path: "/builder", label: "Visual Builder", icon: "layout" }],
    },
  });
}

export default emdashBuilder;

