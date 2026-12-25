import { stripTypeScriptTypes } from "node:module"
import { readFileSync, writeFileSync } from "node:fs"
for (const name of ["terrain", "kingdom", "actors", "adventure", "interface", "simulation"]) {
  writeFileSync("game/" + name + ".js", stripTypeScriptTypes(readFileSync("src/" + name + ".ts", "utf8")))
}
