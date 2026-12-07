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
  const showCatalog = () => renderCatalog(root, runtime, showPlay, showStudio);
  const showPlay = () => render(root, runtime, showStudio, showCatalog);
  showStudio = () => renderStudio(root, pkg, showPlay);
  showCatalog();
}

function renderCatalog(
  root: HTMLElement,
  runtime: ExperienceRuntime,
  onPlay: () => void,
  onOpenStudio: () => void
): void {
  const completed = runtime.state.completed;
  root.innerHTML = `
    <header class="topbar">
      <div class="brand-mark">S<span>·</span>N</div>
      <div class="topbar-title">SERENDIPITY NETWORK <span>GENESIS EXPERIENCE</span></div>
      <div class="play-header-actions"><button class="quiet" id="open-studio">Studio ↗</button></div>
    </header>
    <main class="catalog-shell">
      <section class="catalog-intro">
        <div class="eyebrow">A NINE-CHAPTER JOURNEY</div>
        <h1>Something is<br>beginning.</h1>
        <p>Nine stories. Nine chapter balloons. One invitation to step into the real-world Urban Alchemy project.</p>
        <div class="campaign-progress"><div><span>CHAPTER BALLOONS</span><strong>${completed ? "1" : "0"} <i>/ 9</i></strong></div><div class="progress-track"><span style="width:${completed ? "11.11" : "0"}%"></span></div></div>
      </section>
      <section class="chapter-index">
        <div class="chapter-index-heading"><div><div class="eyebrow">THE GENESIS CAMPAIGN</div><h2>Choose your chapter</h2></div><span class="index-count">01 — 09</span></div>
        <a class="chapter-link available" href="#chapter-1" id="chapter-1">
          <span class="chapter-number">01</span><span class="chapter-copy"><strong>The Door That Wasn't There</strong><small>${completed ? "COMPLETED · 1 CHAPTER BALLOON EARNED" : "AVAILABLE NOW · CHAPTER 1"}</small></span><span class="chapter-arrow">${completed ? "↻" : "→"}</span>
        </a>
        ${[
          ["02","The Balloon"],["03","The Other Player"],["04","The Patch"],
          ["05","The Quest"],["06","The Alchemy"],["07","The Commons"],
          ["08","The Network"],["09","The Invitation"]
        ].map(([number,title]) => `<div class="chapter-link locked"><span class="chapter-number">${number}</span><span class="chapter-copy"><strong>${title}</strong><small>COMING SOON</small></span><span class="chapter-lock">···</span></div>`).join("")}
      </section>
      <section class="genesis-note"><span>✳</span><div><strong>Where the nine lead</strong><p>Collect all nine chapter balloons. Combine them to redeem one Genesis Balloon — your invitation to the Urban Alchemy real-world application.</p></div></section>
    </main>
    <footer>PLAY AT YOUR OWN PACE <span>·</span> YOUR PROGRESS IS SAVED ON THIS DEVICE</footer>
  `;
  root.querySelector<HTMLAnchorElement>("#chapter-1")?.addEventListener("click", event => {
    event.preventDefault();
    onPlay();
  });
  root.querySelector<HTMLButtonElement>("#open-studio")?.addEventListener("click", onOpenStudio);
}
