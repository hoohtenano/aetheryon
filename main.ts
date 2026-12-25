// Package the static build without a browser or third-party Node dependencies.
import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { buildDossier } from "./vendor/makefun-game.ts"

const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output")
const source = (path: string) => resolve(import.meta.dirname, path)
const images = readdirSync(source("screenshots")).sort()
if (images.length !== 4) throw Error("Expected four views of the realms")
for (const [index, image] of images.entries()) {
  const file = statSync(source("screenshots/" + image))
  if (!file.isFile() || !image.startsWith(String(index + 1)) || !image.endsWith(".jpg") || file.size > 256 * 1024)
    throw Error("Check screenshot order, size or format for " + image)
}

mkdirSync(output, { recursive: true })
for (const directory of ["game", "screenshots"]) {
  cpSync(source(directory), resolve(output, directory), { recursive: true })
}
const dossier = buildDossier(output, {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
})
writeFileSync(resolve(output, "dossier.json"), dossier)
