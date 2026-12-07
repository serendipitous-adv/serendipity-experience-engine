import experience from "./experiences/first-glitch.json";
import { ExperienceRuntime } from "./engine/runtime";
import { validatePackage } from "./engine/validate";
import { render } from "./interface/render";
import { renderStudio } from "./interface/editor";
import "./styles.css";
import type { ExperiencePackage } from "./types";

const pkg = experience as ExperiencePackage;
const errors = validatePackage(pkg);
const root = document.querySelector<HTMLElement>("#app");

if (!root) throw new Error("Application root not found.");

if (errors.length) {
  root.innerHTML = `<main class="fatal"><h1>Experience package has errors</h1><ul>${errors.map(e => `<li>${e}</li>`).join("")}</ul></main>`;
} else {
  const runtime = new ExperienceRuntime(pkg);
  let showStudio: () => void;
  const showPlay = () => render(root, runtime, showStudio);
  showStudio = () => renderStudio(root, pkg, showPlay);
  render(root, runtime, showStudio);
}
