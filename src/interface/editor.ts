import type { ExperiencePackage, Scene, Choice } from "../types";

const esc = (value: string) => value.replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]!));

export function renderStudio(
  root: HTMLElement,
  pkg: ExperiencePackage,
  onPlay: () => void
): void {
  let selectedId = pkg.startScene;
  let notice = "Changes are a local draft until you export the package.";
  const draftKey = `serendipity:studio-draft:${pkg.id}`;

  try {
    const saved = localStorage.getItem(draftKey);
    if (saved) {
      const parsed = JSON.parse(saved) as ExperiencePackage;
      if (parsed.id === pkg.id && parsed.scenes && parsed.scenes[pkg.startScene]) {
        Object.assign(pkg, parsed);
        notice = "Restored your last local draft.";
      }
    }
  } catch {
    notice = "Could not restore the previous draft.";
  }

  const persist = () => {
    try {
      localStorage.setItem(draftKey, JSON.stringify(pkg));
      notice = "Draft saved on this device.";
    } catch {
      notice = "Draft could not be saved. Export your package to keep a copy.";
    }
  };

  const tree = (): string => Object.values(pkg.scenes).map(scene => {
    const active = scene.id === selectedId ? " active" : "";
    const targets = [...new Set(scene.choices.map(choice => choice.next))];
    return `<button class="studio-tree-node${active}" data-scene="${esc(scene.id)}">
      <span class="tree-node-dot"></span><span class="tree-node-copy"><strong>${esc(scene.title || scene.id)}</strong><small>${esc(scene.id)}</small></span>
      <span class="tree-node-count">${targets.length ? targets.length + " paths" : "end"}</span>
    </button>`;
  }).join("");

  const render = () => {
    const scene = pkg.scenes[selectedId];
    if (!scene) selectedId = pkg.startScene;
    const current = pkg.scenes[selectedId];
    const options = Object.values(pkg.scenes).map(item =>
      `<option value="${esc(item.id)}">${esc(item.title || item.id)}</option>`
    ).join("");
    const choiceRows = current.choices.map((choice, index) => `
      <div class="studio-choice-row">
        <label><span>CHOICE ${index + 1}</span><input data-choice-label="${index}" value="${esc(choice.label)}" /></label>
        <label><span>LEADS TO</span><select data-choice-target="${index}">${options}</select></label>
        <button class="studio-remove" data-remove-choice="${index}" aria-label="Remove choice">×</button>
      </div>`).join("");

    root.innerHTML = `
      <div class="studio-shell">
        <header class="studio-header">
          <div><div class="studio-kicker">SERENDIPITY NETWORK / AUTHORING STUDIO</div><h1>Experience editor</h1></div>
          <div class="studio-header-actions"><button class="studio-button ghost" id="studio-play">← Play experience</button><button class="studio-button primary" id="studio-export">Export JSON ↓</button></div>
        </header>
        <div class="studio-meta">
          <label><span>EXPERIENCE TITLE</span><input id="package-title" value="${esc(pkg.title)}" /></label>
          <label><span>SUBTITLE</span><input id="package-subtitle" value="${esc(pkg.subtitle)}" /></label>
          <div class="studio-save-status" id="studio-status">${esc(notice)}</div>
        </div>
        <div class="studio-workspace">
          <aside class="studio-panel scene-panel">
            <div class="studio-panel-heading"><div><span class="studio-kicker">STRUCTURE</span><h2>Scene tree</h2></div><button class="studio-add" id="studio-add-scene">+ Scene</button></div>
            <p class="studio-hint">Each card is a scene. Connections are determined by its choices.</p>
            <div class="studio-tree">${tree()}</div>
            <div class="studio-start-note">START SCENE <strong>${esc(pkg.scenes[pkg.startScene]?.title || pkg.startScene)}</strong></div>
          </aside>
          <section class="studio-panel edit-panel">
            <div class="studio-panel-heading"><div><span class="studio-kicker">SCENE CONTENT</span><h2>Edit scene</h2></div><span class="studio-scene-id">${esc(current.id)}</span></div>
            <label class="studio-field"><span>SCENE TITLE</span><input id="scene-title" value="${esc(current.title ?? "")}" placeholder="Give this scene a title" /></label>
            <label class="studio-field"><span>SMALL LABEL / EYEBROW</span><input id="scene-eyebrow" value="${esc(current.eyebrow ?? "")}" placeholder="Optional label" /></label>
            <label class="studio-field"><span>NARRATIVE TEXT · ONE PARAGRAPH PER LINE</span><textarea id="scene-text" rows="8">${esc(current.text.join("\n\n"))}</textarea></label>
            <div class="studio-section-heading"><div><span class="studio-kicker">PLAYER DECISIONS</span><h3>Choices</h3></div><button class="studio-add" id="studio-add-choice">+ Choice</button></div>
            <div class="studio-choices">${choiceRows || '<p class="studio-empty">No choices yet. This scene is an ending unless you add a path.</p>'}</div>
            <div class="studio-editor-foot"><span>Changes update the preview as you edit.</span><button class="studio-button primary" id="studio-save">Save draft</button></div>
          </section>
          <aside class="studio-panel preview-panel">
            <div class="studio-kicker">LIVE PREVIEW</div><h2>Player view</h2>
            <div class="preview-device"><div class="preview-topline">S<span>·</span>N / EXPERIENCE</div>
              <div class="preview-label">${esc(pkg.title)}</div>
              <div class="preview-eyebrow" id="preview-eyebrow">${esc(current.eyebrow ?? "")}</div>
              <h3 id="preview-title">${esc(current.title ?? "Untitled scene")}</h3>
              <div id="preview-text">${current.text.map(p => `<p>${esc(p)}</p>`).join("")}</div>
              <div id="preview-choices">${current.choices.map(c => `<div class="preview-choice">${esc(c.label)} <b>→</b></div>`).join("")}</div>
            </div>
            <p class="studio-hint">Preview is illustrative. Use Play experience to test the actual game flow.</p>
          </aside>
        </div>
        <footer class="studio-footer">CONTENT IS DATA. THE ENGINE DOES THE REST.</footer>
      </div>`;

    root.querySelector<HTMLButtonElement>("#studio-play")?.addEventListener("click", onPlay);
    root.querySelector<HTMLButtonElement>("#studio-save")?.addEventListener("click", () => {
      syncFields();
      persist();
      updateStatus();
    });
    root.querySelector<HTMLButtonElement>("#studio-export")?.addEventListener("click", () => {
      syncFields();
      persist();
      const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${pkg.id}.json`;
      link.click();
      URL.revokeObjectURL(url);
      notice = "Package exported. Keep this JSON file as your portable experience package.";
      updateStatus();
    });
    root.querySelectorAll<HTMLButtonElement>("[data-scene]").forEach(button => {
      button.addEventListener("click", () => {
        syncFields();
        selectedId = button.dataset.scene!;
        render();
      });
    });
    root.querySelector<HTMLButtonElement>("#studio-add-scene")?.addEventListener("click", () => {
      syncFields();
      const id = uniqueId("new_scene");
      pkg.scenes[id] = { id, eyebrow: "NEW SCENE", title: "New scene", text: ["Write the scene here."], choices: [] };
      selectedId = id;
      persist();
      render();
    });
    root.querySelector<HTMLButtonElement>("#studio-add-choice")?.addEventListener("click", () => {
      syncFields();
      const choice: Choice = { id: uniqueId("choice"), label: "New choice", next: pkg.startScene };
      pkg.scenes[selectedId].choices.push(choice);
      persist();
      render();
    });
    root.querySelectorAll<HTMLButtonElement>("[data-remove-choice]").forEach(button => {
      button.addEventListener("click", () => {
        syncFields();
        pkg.scenes[selectedId].choices.splice(Number(button.dataset.removeChoice), 1);
        persist();
        render();
      });
    });
    root.querySelector<HTMLInputElement>("#package-title")?.addEventListener("input", event => {
      pkg.title = (event.target as HTMLInputElement).value;
      updatePreview();
    });
    root.querySelector<HTMLInputElement>("#package-subtitle")?.addEventListener("input", event => {
      pkg.subtitle = (event.target as HTMLInputElement).value;
    });
    ["scene-title", "scene-eyebrow", "scene-text"].forEach(id => {
      root.querySelector<HTMLElement>(`#${id}`)?.addEventListener("input", () => {
        syncFields();
        updatePreview();
      });
    });
    root.querySelectorAll<HTMLInputElement>("[data-choice-label]").forEach(input => {
      input.addEventListener("input", () => {
        syncFields();
        updatePreview();
      });
    });
    root.querySelectorAll<HTMLSelectElement>("[data-choice-target]").forEach(select => {
      select.value = current.choices[Number(select.dataset.choiceTarget)]?.next ?? pkg.startScene;
      select.addEventListener("change", () => {
        syncFields();
        updatePreview();
      });
    });
  };

  const syncFields = () => {
    const scene = pkg.scenes[selectedId];
    const title = root.querySelector<HTMLInputElement>("#scene-title");
    const eyebrow = root.querySelector<HTMLInputElement>("#scene-eyebrow");
    const text = root.querySelector<HTMLTextAreaElement>("#scene-text");
    const packageTitle = root.querySelector<HTMLInputElement>("#package-title");
    const packageSubtitle = root.querySelector<HTMLInputElement>("#package-subtitle");
    if (title) scene.title = title.value;
    if (eyebrow) scene.eyebrow = eyebrow.value;
    if (text) scene.text = text.value.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    if (packageTitle) pkg.title = packageTitle.value;
    if (packageSubtitle) pkg.subtitle = packageSubtitle.value;
    root.querySelectorAll<HTMLInputElement>("[data-choice-label]").forEach(input => {
      const choice = scene.choices[Number(input.dataset.choiceLabel)];
      if (choice) choice.label = input.value;
    });
    root.querySelectorAll<HTMLSelectElement>("[data-choice-target]").forEach(select => {
      const choice = scene.choices[Number(select.dataset.choiceTarget)];
      if (choice) choice.next = select.value;
    });
  };

  const updatePreview = () => {
    const scene = pkg.scenes[selectedId];
    const eyebrow = root.querySelector<HTMLElement>("#preview-eyebrow");
    const title = root.querySelector<HTMLElement>("#preview-title");
    const text = root.querySelector<HTMLElement>("#preview-text");
    const choices = root.querySelector<HTMLElement>("#preview-choices");
    const label = root.querySelector<HTMLElement>(".preview-label");
    if (eyebrow) eyebrow.textContent = scene.eyebrow ?? "";
    if (title) title.textContent = scene.title ?? "Untitled scene";
    if (text) text.innerHTML = scene.text.map(p => `<p>${esc(p)}</p>`).join("");
    if (choices) choices.innerHTML = scene.choices.map(c => `<div class="preview-choice">${esc(c.label)} <b>→</b></div>`).join("");
    if (label) label.textContent = pkg.title;
  };

  const updateStatus = () => {
    const status = root.querySelector<HTMLElement>("#studio-status");
    if (status) status.textContent = notice;
  };

  const uniqueId = (base: string) => {
    let id = base;
    let index = 2;
    while (pkg.scenes[id] || Object.values(pkg.scenes).some(scene => scene.choices.some(c => c.id === id))) {
      id = `${base}_${index++}`;
    }
    return id;
  };

  render();
}
