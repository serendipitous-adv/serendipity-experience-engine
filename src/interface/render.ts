import type { ExperienceRuntime } from "../engine/runtime";
import type { RealWorldAction } from "../types";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]!));

function actionCard(action: RealWorldAction, done: boolean): string {
  return `<section class="action-card">
    <div class="eyebrow">REAL-WORLD INVITATION · ${escapeHtml(action.type.toUpperCase())}</div>
    <h3>${escapeHtml(action.title)}</h3>
    <p>${escapeHtml(action.instruction)}</p>
    ${action.safeAlternative ? `<p class="muted"><strong>Alternative:</strong> ${escapeHtml(action.safeAlternative)}</p>` : ""}
    <button class="secondary" data-action="${escapeHtml(action.id)}" ${done ? "disabled" : ""}>${done ? "Marked complete" : "I did this"}</button>
    <p class="micro">Self-attested. No location tracking or proof required.</p>
  </section>`;
}

function sceneImage(scene: { image?: string; imageAlt?: string; imageCredit?: string; imageSource?: string; visualPhase?: string }): string {
  if (!scene.image) return "";
  const credit = scene.imageCredit
    ? `<figcaption>${escapeHtml(scene.imageCredit)}${scene.imageSource ? ` · <a href="${escapeHtml(scene.imageSource)}" target="_blank" rel="noreferrer">Source &amp; license</a>` : ""}</figcaption>`
    : "";
  return `<figure class="scene-image phase-${escapeHtml(scene.visualPhase ?? "ordinary")}">
    <img src="${escapeHtml(scene.image)}" alt="${escapeHtml(scene.imageAlt ?? "")}" loading="eager" />
    ${credit}
  </figure>`;
}

export function render(
  root: HTMLElement,
  runtime: ExperienceRuntime,
  onOpenStudio: () => void = () => undefined,
  onOpenCatalog: () => void = () => undefined
): void {
  const scene = runtime.scene;
  const state = runtime.state;
  const choices = runtime.availableChoices();
  const artifactMarkup = state.earnedArtifacts.map(id => {
    const item = runtime.package.artifacts?.[id];
    return item ? `<div class="artifact"><span>${escapeHtml(item.symbol ?? "◇")}</span><div><strong>${escapeHtml(item.name)}</strong><p>${escapeHtml(item.description)}</p></div></div>` : "";
  }).join("");
  const linearAdvance = choices.length === 1 && choices[0].label === "Continue";
  const chapterNumber = runtime.package.campaign?.chapterNumber ?? 1;

  root.innerHTML = `
    <header class="topbar">
      <div class="brand-mark">S<span>·</span>N</div>
      <div class="topbar-title">SERENDIPITY NETWORK <span>GENESIS · CHAPTER ${String(chapterNumber).padStart(2,"0")}</span></div>
      <div class="play-header-actions"><button class="quiet" id="chapter-index">Chapters</button><button class="quiet" id="open-studio">Studio ↗</button><button class="quiet" id="reset">Restart</button></div>
    </header>
    <main class="layout phase-${escapeHtml(scene.visualPhase ?? "ordinary")}">
      <section class="story">
        <div class="package-label">${escapeHtml(runtime.package.title)} <span> / ${escapeHtml(runtime.package.subtitle)}</span></div>
        <div class="story-progress"><span>CHAPTER ${String(chapterNumber).padStart(2,"0")} OF 09</span><span>${state.visitedScenes.length} FRAMES DISCOVERED</span></div>
        <div class="story-progress-track"><span style="width:${Math.min(100, state.visitedScenes.length / Object.keys(runtime.package.scenes).length * 100)}%"></span></div>
        ${scene.eyebrow ? `<div class="eyebrow">${escapeHtml(scene.eyebrow)}</div>` : ""}
        ${sceneImage(scene)}
        ${scene.title ? `<h1>${escapeHtml(scene.title)}</h1>` : ""}
        <div class="narrative">${scene.text.map(p => `<p>${escapeHtml(p)}</p>`).join("")}</div>
        ${(scene.actions ?? []).map(action => actionCard(action, state.completedActions.includes(action.id))).join("")}
        <div class="choices">
          ${choices.map(choice => `<button class="choice ${linearAdvance ? "continue-choice" : ""}" data-choice="${escapeHtml(choice.id)}"><span>${escapeHtml(choice.label)}</span><b>→</b></button>`).join("")}
          ${choices.length === 0 ? `<div class="end-note">${state.completed ? "CHAPTER COMPLETE" : "There are no available choices in this scene."}</div>` : ""}
        </div>
        ${state.completed ? `<div class="completion"><span>🎈</span><div><strong>Chapter ${chapterNumber} balloon earned</strong><p>One of nine chapter balloons. Collect all nine to redeem your Genesis Balloon.</p><button class="secondary" id="return-chapters">Return to chapters</button></div></div>` : ""}
      </section>
      <aside class="sidebar">
        <section class="side-panel"><div class="eyebrow">YOUR GENESIS JOURNEY</div>
          <div class="stat"><span>Chapter balloons</span><strong>${state.completed ? "1" : "0"} / 9</strong></div>
          <div class="stat"><span>Scenes discovered</span><strong>${state.visitedScenes.length}</strong></div>
        </section>
        <section class="side-panel"><div class="eyebrow">DISCOVERIES</div>
          ${state.discoveries.length ? state.discoveries.map(x => `<div class="list-item">◇ ${escapeHtml(x.replaceAll("_", " "))}</div>`).join("") : `<p class="muted">The story is just beginning.</p>`}
        </section>
        <section class="side-panel"><div class="eyebrow">COLLECTED ARTIFACTS</div>
          ${artifactMarkup || `<p class="muted">Your collection is empty.</p>`}
        </section>
        <section class="side-panel"><div class="eyebrow">JOURNAL</div>
          ${state.journal.length ? state.journal.slice(-5).map(x => `<p class="journal-entry">${escapeHtml(x)}</p>`).join("") : `<p class="muted">Your observations will appear here.</p>`}
        </section>
      </aside>
    </main>
    <footer>PLAY AT YOUR OWN PACE <span>·</span> PROGRESS SAVED LOCALLY</footer>
  `;

  root.querySelectorAll<HTMLButtonElement>("[data-choice]").forEach(button => {
    button.addEventListener("click", () => {
      runtime.choose(button.dataset.choice!);
      render(root, runtime, onOpenStudio, onOpenCatalog);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
  root.querySelectorAll<HTMLButtonElement>("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
      const action = (scene.actions ?? []).find(item => item.id === button.dataset.action);
      if (action) runtime.completeAction(action);
      render(root, runtime, onOpenStudio, onOpenCatalog);
    });
  });
  root.querySelector<HTMLButtonElement>("#open-studio")?.addEventListener("click", onOpenStudio);
  root.querySelector<HTMLButtonElement>("#chapter-index")?.addEventListener("click", onOpenCatalog);
  root.querySelector<HTMLButtonElement>("#return-chapters")?.addEventListener("click", onOpenCatalog);
  root.querySelector<HTMLButtonElement>("#reset")?.addEventListener("click", () => {
    if (confirm("Restart this chapter and erase its local progress?")) {
      runtime.reset();
      render(root, runtime, onOpenStudio, onOpenCatalog);
    }
  });
}
