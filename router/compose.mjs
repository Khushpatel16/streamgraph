import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { assertSupergraphComposes } from "./lib/compose-supergraph.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const sdl = assertSupergraphComposes();
writeFileSync(join(__dirname, "supergraph.graphql"), sdl);
console.log(`✓ wrote ${join(__dirname, "supergraph.graphql")}`);
