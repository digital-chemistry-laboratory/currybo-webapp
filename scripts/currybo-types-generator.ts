import fs from "node:fs";
import toml from "toml";
import json2ts from "@hacxy/json2ts";

const curryboInterface = fs.readFileSync("currybo/interface.toml", "utf8");
const interf = toml.parse(curryboInterface);

json2ts(JSON.stringify(interf), "CurryboInterface").then((code) => {
  fs.writeFileSync(
    "types/currybo-interface.ts",
    `/*
 * This file was generated using the scripts/currybo-types-generator.ts script.
 * Do not modify this file manually.
 */

${code}`,
  );
});
