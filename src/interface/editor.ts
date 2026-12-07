import type { ExperiencePackage, Choice, RealWorldAction, Artifact } from "../types";
import { validatePackage } from "../engine/validate";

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
          <div class="studio-header-actions"><button class="studio-button ghost" id="studio-play">← Play</button><button class="studio-button ghost" id="studio-new">New</button><button class="studio-button ghost" id="studio-import">Import</button><input id="studio-import-file" type="file" accept="application/json,.json" hidden /><button class="studio-button primary" id="studio-export">Export JSON ↓</button></div>
        </header>
        <div class="studio-meta">
          <label><span>EXPERIENCE TITLE</span><input id="package-title" value="${esc(pkg.title)}" /></label>
          <label><span>PACKAGE ID</span><input id="package-id" value="${esc(pkg.id)}" /></label>\n          <label><span>VERSION</span><input id="package-version" type="number" min="1" value="${pkg.version}" /></label>\n          <label><span>SUBTITLE</span><input id="package-subtitle" value="${esc(pkg.subtitle)}" /></label>\n          <label class="studio-description"><span>DESCRIPTION</span><input id="package-description" value="${esc(pkg.description)}" /></label>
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
            <div class="studio-section-heading"><div><span class="studio-kicker">REAL-WORLD MECHANICS</span><h3>Player actions</h3></div><button class="studio-add" id="studio-add-action">+ Action</button></div>\n            <div class="studio-actions">${(current.actions ?? []).map((action, index) => `<div class="studio-action-row"><label><span>ACTION TITLE</span><input data-action-title="${index}" value="${esc(action.title)}" /></label><label><span>TYPE</span><select data-action-type="${index}">${["reflection","observe","create","connect","contribute"].map(type => `<option value="${type}" ${action.type === type ? "selected" : ""}>${type}</option>`).join("")}</select></label><label><span>INSTRUCTION</span><textarea data-action-instruction="${index}" rows="3">${esc(action.instruction)}</textarea></label><button class="studio-remove" data-remove-action="${index}" aria-label="Remove action">×</button></div>`).join("") || `<p class="studio-empty">No real-world actions in this scene.</p>`}</div>\n            <div class="studio-section-heading"><div><span class="studio-kicker">COLLECTIBLES</span><h3>Artifacts and rewards</h3></div><button class="studio-add" id="studio-add-artifact">+ Artifact</button></div>\n            <div class="studio-artifacts">${Object.values(pkg.artifacts ?? {}).map((artifact, index) => `<div class="studio-artifact-row"><label><span>ID</span><input data-artifact-id="${index}" value="${esc(artifact.id)}" /></label><label><span>NAME</span><input data-artifact-name="${index}" value="${esc(artifact.name)}" /></label><label><span>SYMBOL</span><input data-artifact-symbol="${index}" value="${esc(artifact.symbol ?? "◈")}" /></label><label><span>DESCRIPTION</span><textarea data-artifact-description="${index}" rows="2">${esc(artifact.description)}</textarea></label><button class="studio-remove" data-remove-artifact="${index}" aria-label="Remove artifact">×</button></div>`).join("") || `<p class="studio-empty">No artifacts defined yet.</p>`}</div>\n            <div class="studio-section-heading"><div><span class="studio-kicker">COMPLETION</span><h3>Completion reward</h3></div></div>\n            <label class="studio-field"><span>ARTIFACT AWARDED WHEN COMPLETE</span><select id="completion-artifact"><option value="">No completion artifact</option>${Object.values(pkg.artifacts ?? {}).map(a => `<option value="${esc(a.id)}" ${pkg.completion?.artifactId === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>\n            <label class="studio-field"><span>REQUIRED SCENES · COMMA-SEPARATED IDS</span><input id="completion-scenes" value="${esc((pkg.completion?.requiredScenes ?? []).join(", "))}" placeholder="ending" /></label>\n            <label class="studio-field"><span>REQUIRED ACTIONS · COMMA-SEPARATED IDS</span><input id="completion-actions" value="${esc((pkg.completion?.requiredActions ?? []).join(", "))}" placeholder="optional action ids" /></label>\n            <div class="studio-editor-foot"><span>Validate, save locally, or export a portable package.</span><button class="studio-button primary" id="studio-save">Save draft</button></div>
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
    root.querySelector<HTMLButtonElement>("#studio-new")?.addEventListener("click", () => {
      if (!confirm("Start a new experience? Export or save your current draft first.")) return;
      const fresh: ExperiencePackage = { id: "new-experience", version: 1, title: "New experience", subtitle: "A new possibility", description: "", startScene: "start", scenes: { start: { id: "start", eyebrow: "BEGIN", title: "The beginning", text: ["Write your opening here."], choices: [] } }, artifacts: {} };
      Object.keys(pkg).forEach(key => delete (pkg as unknown as Record<string, unknown>)[key]);
      Object.assign(pkg, fresh); selectedId = "start"; persist(); render();
    });
    root.querySelector<HTMLButtonElement>("#studio-import")?.addEventListener("click", () => root.querySelector<HTMLInputElement>("#studio-import-file")?.click());
    root.querySelector<HTMLInputElement>("#studio-import-file")?.addEventListener("change", async event => {
      const file = (event.target as HTMLInputElement).files?.[0]; if (!file) return;
      try { const imported = JSON.parse(await file.text()) as ExperiencePackage; const errors = validatePackage(imported); if (errors.length) throw new Error(errors.join(" "));
        Object.keys(pkg).forEach(key => delete (pkg as unknown as Record<string, unknown>)[key]); Object.assign(pkg, imported); selectedId = pkg.startScene; persist(); render();
      } catch (error) { alert(`Could not import package: ${error instanceof Error ? error.message : "Invalid JSON"}`); }
    });
    root.querySelector<HTMLButtonElement>("#studio-save")?.addEventListener("click", () => {
      syncFields();
      persist();
      updateStatus();
    });
    root.querySelector<HTMLButtonElement>("#studio-export")?.addEventListener("click", () => {
      syncFields();
      persist();
      const errors = validatePackage(pkg);
      if (errors.length) { notice = `Cannot export: ${errors.join(" ")}`; updateStatus(); alert(notice); return; }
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
    root.querySelector<HTMLButtonElement>("#studio-add-action")?.addEventListener("click", () => {
      syncFields(); const actions = pkg.scenes[selectedId].actions ?? (pkg.scenes[selectedId].actions = []);
      const action: RealWorldAction = { id: uniqueId("action"), type: "reflection", title: "New action", instruction: "Describe a safe, optional action." }; actions.push(action); persist(); render();
    });
    root.querySelectorAll<HTMLButtonElement>("[data-remove-action]").forEach(button => button.addEventListener("click", () => { syncFields(); pkg.scenes[selectedId].actions?.splice(Number(button.dataset.removeAction), 1); persist(); render(); }));
    root.querySelector<HTMLButtonElement>("#studio-add-artifact")?.addEventListener("click", () => {
      syncFields(); pkg.artifacts ??= {}; const id = uniqueId("artifact"); const artifact: Artifact = { id, name: "New artifact", description: "Describe what this collectible represents.", symbol: "◈" }; pkg.artifacts[id] = artifact; persist(); render();
    });
    root.querySelectorAll<HTMLButtonElement>("[data-remove-artifact]").forEach(button => button.addEventListener("click", () => { syncFields(); const artifact = Object.values(pkg.artifacts ?? {})[Number(button.dataset.removeArtifact)]; if (artifact) delete pkg.artifacts?.[artifact.id]; persist(); render(); }));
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
    root.querySelectorAll<HTMLInputElement>("[data-action-title]").forEach(input => input.addEventListener("input", () => { syncFields(); }));
    root.querySelectorAll<HTMLTextAreaElement>("[data-action-instruction]").forEach(input => input.addEventListener("input", () => { syncFields(); }));
    root.querySelectorAll<HTMLSelectElement>("[data-action-type]").forEach(input => input.addEventListener("change", () => { syncFields(); }));
    root.querySelectorAll<HTMLInputElement>("[data-artifact-id], [data-artifact-name], [data-artifact-symbol]").forEach(input => input.addEventListener("input", () => { syncFields(); }));
    root.querySelectorAll<HTMLTextAreaElement>("[data-artifact-description]").forEach(input => input.addEventListener("input", () => { syncFields(); }));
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
    pkg.id = root.querySelector<HTMLInputElement>("#package-id")?.value.trim() || pkg.id;
    pkg.version = Number(root.querySelector<HTMLInputElement>("#package-version")?.value || 1);
    pkg.description = root.querySelector<HTMLInputElement>("#package-description")?.value ?? pkg.description;
    if (packageSubtitle) pkg.subtitle = packageSubtitle.value;
    const enabled = root.querySelector<HTMLInputElement>("#campaign-enabled")?.checked;
    if (enabled) pkg.campaign = { id: root.querySelector<HTMLInputElement>("#campaign-id")?.value.trim() || "campaign", title: root.querySelector<HTMLInputElement>("#campaign-title")?.value.trim() || "Campaign", chapterNumber: Number(root.querySelector<HTMLInputElement>("#campaign-number")?.value || 1), totalChapters: Number(root.querySelector<HTMLInputElement>("#campaign-total")?.value || 1), previousPackageId: root.querySelector<HTMLInputElement>("#campaign-previous")?.value.trim() || undefined, finalArtifactId: root.querySelector<HTMLInputElement>("#campaign-final-artifact")?.value.trim() || undefined }; else delete pkg.campaign;
    const completionArtifact = root.querySelector<HTMLSelectElement>("#completion-artifact")?.value;
    pkg.completion ??= {}; if (completionArtifact) pkg.completion.artifactId = completionArtifact; else delete pkg.completion.artifactId;
    pkg.completion.requiredScenes = (root.querySelector<HTMLInputElement>("#completion-scenes")?.value ?? "").split(",").map(value => value.trim()).filter(Boolean);
    pkg.completion.requiredActions = (root.querySelector<HTMLInputElement>("#completion-actions")?.value ?? "").split(",").map(value => value.trim()).filter(Boolean);
    root.querySelectorAll<HTMLInputElement>("[data-choice-label]").forEach(input => {
      const choice = scene.choices[Number(input.dataset.choiceLabel)];
      if (choice) choice.label = input.value;
    });
    root.querySelectorAll<HTMLSelectElement>("[data-choice-target]").forEach(select => {
      const choice = scene.choices[Number(select.dataset.choiceTarget)];
      if (choice) choice.next = select.value;
    });
    root.querySelectorAll<HTMLInputElement>("[data-action-title]").forEach(input => {
      const action = scene.actions?.[Number(input.dataset.actionTitle)];
      if (action) action.title = input.value;
    });
    root.querySelectorAll<HTMLSelectElement>("[data-action-type]").forEach(input => {
      const action = scene.actions?.[Number(input.dataset.actionType)];
      if (action) action.type = input.value as RealWorldAction["type"];
    });
    root.querySelectorAll<HTMLTextAreaElement>("[data-action-instruction]").forEach(input => {
      const action = scene.actions?.[Number(input.dataset.actionInstruction)];
      if (action) action.instruction = input.value;
    });
    const artifacts = Object.values(pkg.artifacts ?? {});
    root.querySelectorAll<HTMLInputElement>("[data-artifact-id]").forEach(input => {
      const artifact = artifacts[Number(input.dataset.artifactId)];
      if (!artifact) return;
      const oldId = artifact.id;
      const nextId = input.value.trim() || oldId;
      if (oldId !== nextId) {
        delete pkg.artifacts?.[oldId];
        artifact.id = nextId;
        if (pkg.artifacts) pkg.artifacts[nextId] = artifact;
        if (pkg.completion?.artifactId === oldId) pkg.completion.artifactId = nextId;
        if (pkg.campaign?.finalArtifactId === oldId) pkg.campaign.finalArtifactId = nextId;
        const option = root.querySelector<HTMLOptionElement>(`#completion-artifact option[value="${oldId}"]`);
        if (option) { option.value = nextId; option.textContent = artifact.name; }
      }
    });
    root.querySelectorAll<HTMLInputElement>("[data-artifact-name]").forEach(input => {
      const artifact = artifacts[Number(input.dataset.artifactName)];
      if (artifact) artifact.name = input.value;
    });
    root.querySelectorAll<HTMLInputElement>("[data-artifact-symbol]").forEach(input => {
      const artifact = artifacts[Number(input.dataset.artifactSymbol)];
      if (artifact) artifact.symbol = input.value;
    });
    root.querySelectorAll<HTMLTextAreaElement>("[data-artifact-description]").forEach(input => {
      const artifact = artifacts[Number(input.dataset.artifactDescription)];
      if (artifact) artifact.description = input.value;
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
