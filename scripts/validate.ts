import { readFileSync } from "node:fs";
import experience from "../src/experiences/first-glitch.json";
import { validatePackage } from "../src/engine/validate";
import type { ExperiencePackage } from "../src/types";

const pkg = experience as ExperiencePackage;
const errors = validatePackage(pkg);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
const raw = readFileSync(new URL("../src/experiences/first-glitch.json", import.meta.url), "utf8");
JSON.parse(raw);
console.log(`Validated "${pkg.title}" (${Object.keys(pkg.scenes).length} scenes).`);
