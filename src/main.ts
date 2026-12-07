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
  showWelcome(root, showCatalog);
}


function showWelcome(root: HTMLElement, enterWorld: () => void): void {
  root.innerHTML = `
    <main class="welcome-screen">
      <section class="welcome-content">
        <div class="welcome-mark" aria-hidden="true">S<span>·</span>N</div>
        <h1>Welcome.</h1>
        <button class="enter-world-button" id="enter-world">Enter world</button>
        <div class="welcome-art" role="img" aria-label="A glowing doorway on a quiet green horizon">
          <div class="art-halo"></div><div class="art-horizon"></div>
          <div class="art-path"></div><div class="art-gateway"><div class="art-gateway-light"></div></div>
          <div class="art-ground"></div>
        </div>
      </section>
    </main>
  `;
  root.querySelector<HTMLButtonElement>("#enter-world")?.addEventListener("click", enterWorld);
}

function renderCatalog(
  root: HTMLElement,
  runtime: ExperienceRuntime,
  onPlay: () => void,
  onOpenStudio: () => void
): void {
  const completed = runtime.state.completed;
  const chapters = [
    ["01", "The Glitch", "GAME STATE", "Discoveries · flags · journal · saved progress", true],
    ["02", "The Balloon", "REWARDS & INVENTORY", "Collectibles · completion rewards · collections", false],
    ["03", "The Other Player", "PLAYER-TO-PLAYER EXCHANGE", "Identity · gifting · receiving", false],
    ["04", "The Patch", "LOCAL WORLDS", "Independent places · local rules · access", false],
    ["05", "The Quest", "CREATION & PUBLISHING", "Create · publish · play · complete", false],
    ["06", "The Alchemy", "CONTRIBUTION SYSTEMS", "Resources · collaboration · reward allocation", false],
    ["07", "The Commons", "SHARED STEWARDSHIP", "Shared assets · access · responsibilities", false],
    ["08", "The Network", "FEDERATION", "Discovery · interoperability · connected patches", false],
    ["09", "The Invitation", "REAL-WORLD PLAY", "Actions · seeds · participation", false]
  ] as const;

  root.innerHTML = `
    <header class="topbar catalog-topbar">
      <div class="brand-mark">S<span>·</span>N</div>
      <div class="topbar-title">SERENDIPITY NETWORK <span>GENESIS EXPERIENCE / MECHANICS PROTOCOL</span></div>
      <div class="play-header-actions"><button class="quiet" id="open-studio">Studio ↗</button></div>
    </header>
    <main class="catalog-shell">
      <section class="catalog-intro">
        <div class="eyebrow">A NINE-CHAPTER PLAYABLE INTRODUCTION</div>
        <h1>Learn the game.<br>Then change the game.</h1>
        <p>Nine short chapters introduce the mechanics that make a player-powered world possible. Each chapter teaches one system by letting you use it.</p>
        <div class="catalog-signal"><span class="signal-dot"></span> CAMPAIGN STATUS · ${completed ? "CHAPTER 01 COMPLETE" : "CHAPTER 01 READY"}</div>
        <div class="campaign-progress"><div><span>CHAPTER BALLOONS</span><strong>${completed ? "1" : "0"} <i>/ 9</i></strong></div><div class="progress-track"><span style="width:${completed ? "11.11" : "0"}%"></span></div></div>
      </section>
      <section class="chapter-index">
        <div class="chapter-index-heading"><div><div class="eyebrow">GENESIS MECHANICS</div><h2>Break the matrix</h2></div><span class="index-count">01 — 09</span></div>
        ${chapters.map(([number,title,mechanic,summary,available]) => `
          <${available ? "a" : "div"} class="chapter-link ${available ? "available" : "locked"}" ${available ? 'href="#chapter-1" id="chapter-1"' : ""}>
            <span class="chapter-number">${number}</span>
            <span class="chapter-copy"><strong>${title}</strong><small>${mechanic} · ${summary}</small></span>
            <span class="${available ? "chapter-arrow" : "chapter-lock"}">${available ? (completed ? "↻" : "→") : "···"}</span>
          </${available ? "a" : "div"}>
        `).join("")}
      </section>
      <section class="genesis-note"><span>✳</span><div><strong>NINE MECHANICS. ONE THRESHOLD.</strong><p>Each chapter awards one chapter balloon. All nine chapter balloons combine into a separate Genesis Balloon: an invitation to take what you have learned into the real world. Later mechanics are shown as the roadmap, not as features that are already live.</p></div></section>
    </main>
    <footer>PLAY AT YOUR OWN PACE <span>·</span> CHAPTER PROGRESS SAVED ON THIS DEVICE</footer>
  `;
  root.querySelector<HTMLAnchorElement>("#chapter-1")?.addEventListener("click", event => {
    event.preventDefault();
    onPlay();
  });
  root.querySelector<HTMLButtonElement>("#open-studio")?.addEventListener("click", onOpenStudio);
}
