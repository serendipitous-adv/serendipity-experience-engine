import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { validatePackage } from "../src/engine/validate";
import type { ExperiencePackage } from "../src/types";

const directory = resolve("src/experiences");
const files = readdirSync(directory).filter(file => file.endsWith(".json")).sort();
if (!files.length) {
  console.error("No experience packages found in src/experiences.");
  process.exit(1);
}

let failed = false;
for (const file of files) {
  try {
    const pkg = JSON.parse(readFileSync(resolve(directory, file), "utf8")) as ExperiencePackage;
    const errors = validatePackage(pkg);
    if (errors.length) {
      failed = true;
      console.error(`\n${file}:\n- ${errors.join("\n- ")}`);
    } else {
      console.log(`Validated "${pkg.title}" (${Object.keys(pkg.scenes).length} scenes).`);
    }
  } catch (error) {
    failed = true;
    console.error(`\n${file}: invalid JSON or unreadable package: ${error instanceof Error ? error.message : String(error)}`);
  }
}

if (failed) process.exit(1);
console.log(`\nAll ${files.length} experience package(s) passed validation.`);
