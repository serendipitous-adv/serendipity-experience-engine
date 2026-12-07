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
    <header class="topbar catalog-topbar">
      <div class="brand-mark">S<span>·</span>N</div>
      <div class="topbar-title">SERENDIPITY NETWORK <span>GENESIS EXPERIENCE / SYSTEM STATUS: UNSTABLE</span></div>
      <div class="play-header-actions"><button class="quiet" id="open-studio">Studio ↗</button></div>
    </header>
    <main class="catalog-shell">
      <section class="catalog-intro">
        <div class="eyebrow">A NINE-CHAPTER INTERRUPTION</div>
        <h1>The world is<br>not as fixed as it looks.</h1>
        <p>You were told this was a game. That's true. It just isn't the whole truth.</p>
        <div class="catalog-signal"><span class="signal-dot"></span> CONNECTION ESTABLISHED · REALITY CHECK PENDING</div>
        <div class="campaign-progress"><div><span>CHAPTER BALLOONS</span><strong>${completed ? "1" : "0"} <i>/ 9</i></strong></div><div class="progress-track"><span style="width:${completed ? "11.11" : "0"}%"></span></div></div>
      </section>
      <section class="chapter-index">
        <div class="chapter-index-heading"><div><div class="eyebrow">GENESIS PROTOCOL</div><h2>Break the matrix</h2></div><span class="index-count">01 — 09</span></div>
        <a class="chapter-link available" href="#chapter-1" id="chapter-1">
          <span class="chapter-number">01</span><span class="chapter-copy"><strong>The Glitch</strong><small>${completed ? "COMPLETED · CHAPTER BALLOON EARNED" : "SIGNAL DETECTED · ENTER"}</small></span><span class="chapter-arrow">${completed ? "↻" : "→"}</span>
        </a>
        ${[
          ["02","The Balloon"],["03","The Other Player"],["04","The Patch"],
          ["05","The Quest"],["06","The Alchemy"],["07","The Commons"],
          ["08","The Network"],["09","The Invitation"]
        ].map(([number,title]) => `<div class="chapter-link locked"><span class="chapter-number">${number}</span><span class="chapter-copy"><strong>${title}</strong><small> SIGNAL NOT YET RECEIVED </small></span><span class="chapter-lock">···</span></div>`).join("")}
      </section>
      <section class="genesis-note"><span>✳</span><div><strong>THIS IS NOT THE ENDGAME</strong><p>Nine chapter balloons become one Genesis Balloon: the threshold from understanding the game to participating in its real-world ecosystem. The objective is not to win. It's to unlock agency — yours, and ours.</p></div></section>
    </main>
    <footer>YOU ARE NOT REQUIRED TO BELIEVE ANYTHING <span>·</span> JUST KEEP LOOKING</footer>
  `;
  root.querySelector<HTMLAnchorElement>("#chapter-1")?.addEventListener("click", event => {
    event.preventDefault();
    onPlay();
  });
  root.querySelector<HTMLButtonElement>("#open-studio")?.addEventListener("click", onOpenStudio);
}
