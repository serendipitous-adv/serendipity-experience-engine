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
  const showCatalog = () => renderCatalog(root, runtime, showPlay, showStudio, () => showHome(root, runtime, showPlay, showStudio, showCatalog));
  const showPlay = () => render(root, runtime, showStudio, showCatalog);
  showStudio = () => renderStudio(root, pkg, () => showHome(root, runtime, showPlay, showStudio, showCatalog));
  showWelcome(root, () => showHome(root, runtime, showPlay, showStudio, showCatalog));
}



function escapeText(value: string): string {
  return value.replace(/[&<>"\']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "\'": "&#39;" })[character] ?? character);
}

function showWelcome(root: HTMLElement, enterWorld: () => void): void {
  root.innerHTML = `
    <main class="welcome-screen">
      <div class="welcome-atmosphere" aria-hidden="true">
        <div class="welcome-ring ring-one"></div>
        <div class="welcome-ring ring-two"></div>
        <div class="welcome-ring ring-three"></div>
        <div class="welcome-horizon"></div>
      </div>
      <section class="welcome-content">
        <div class="welcome-mark">S<span>·</span>N</div>
        <p class="welcome-kicker">SERENDIPITY NETWORK</p>
        <h1>Welcome.</h1>
        <button class="enter-world-button" id="enter-world">Enter world <span>→</span></button>
      </section>
      <div class="welcome-footer">A WORLD IN THE MAKING</div>
    </main>
  `;
  root.querySelector<HTMLButtonElement>("#enter-world")?.addEventListener("click", enterWorld);
}

function showHome(root: HTMLElement, runtime: ExperienceRuntime, onPlay: () => void, onOpenStudio: () => void, onOpenCatalog: () => void) {
  const state = runtime.state;
  const routeNames: Record<string,string> = {home:"Home",map:"Map",messages:"Messages",seeds:"Seeds",quests:"Quests",guilds:"Guilds",stories:"Stories",profile:"Profile"};
  let route = "home";
  const draw = () => {
    const nav = ["home","map","quests","messages","profile"].map(id => '<button data-route="' + id + '" class="' + (route===id?"active":"") + '"><span>' + ({home:"⌂",map:"⌖",quests:"◇",messages:"✉",profile:"◉"} as Record<string,string>)[id] + '</span>' + routeNames[id] + '</button>').join("");
    let body = "";
    if (route === "home") {
      body = '<section class="home-welcome"><div><div class="world-eyebrow">YOUR PLACE IN THE NETWORK</div><h1>Welcome home.</h1><p>A world is taking shape. Find your place in it.</p></div><div class="home-orbit"><span>S<span>·</span>N</span></div></section>' +
      '<section class="home-patch-card"><div class="patch-art"><span>⌖</span><small>A WORLD OF POSSIBILITIES</small></div><div><div class="world-eyebrow">YOUR WORLD</div><h2>Your Patch is waiting.</h2><p>Your home in the network will grow from the places and people you connect with.</p><button data-route="map">Explore the map →</button></div></section>' +
      '<div class="home-section-heading"><div class="world-eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Your journey</h2></div><section class="journey-card"><div><div class="world-eyebrow">GENESIS · CHAPTER 01</div><h3>The Glitch</h3><p>' + (state.completed?"Your first Chapter Balloon is earned.":"Something is out of place. Follow the signal and discover how this world remembers.") + '</p></div><button id="play-chapter">' + (state.completed?"Replay":"Continue") + ' →</button></section>' +
      '<div class="home-section-heading"><div class="world-eyebrow">YOUR WORLD, YOUR PEOPLE</div><h2>Find your way around</h2></div><section class="world-module-grid">' +
      ["map","messages","seeds","quests","guilds","stories","profile"].map(id => '<button class="world-module" data-route="' + id + '"><span>' + ({map:"⌖",messages:"✉",seeds:"✳",quests:"◇",guilds:"⚑",stories:"▤",profile:"◉"} as Record<string,string>)[id] + '</span><strong>' + routeNames[id] + '</strong><small>' + ({map:"Explore places and Patches",messages:"Conversations and invitations",seeds:"Beginnings waiting to take root",quests:"Things you can do",guilds:"People organizing together",stories:"The memory of this world",profile:"Your identity and journey"} as Record<string,string>)[id] + '</small></button>').join("") + '</section>';
    } else if (route === "map") {
      body = '<div class="section-heading"><div class="world-eyebrow">EXPLORE</div><h1>The Map</h1><p>Every Patch begins somewhere. The world map will connect places, people, quests, and shared resources.</p></div><section class="map-placeholder"><div class="map-pin">⌖</div><span class="map-label">YOUR WORLD</span><div class="map-legend">PLACES · QUESTS · PATCHES</div></section><p class="feature-note">The map is a foundation, not a live location tracker. Connected Patches and map data are not available yet. No location is being collected in this preview.</p>';
    } else if (route === "quests") {
      body = '<div class="section-heading"><div class="world-eyebrow">TAKE PART</div><h1>Quests</h1><p>Possibilities become real when someone acts on them.</p></div><section class="journey-card"><div class="world-eyebrow">AVAILABLE EXPERIENCE · GENESIS 01</div><h2>The Glitch</h2><p>Discover the first mechanic of a player-powered world.</p><button id="play-chapter">Enter experience →</button></section><p class="feature-note">The remaining eight Genesis mechanics are in development.</p>';
    } else if (route === "stories") {
      body = '<div class="section-heading"><div class="world-eyebrow">THE LIVING MEMORY</div><h1>Stories</h1><p>A world is made of what happens in it — and what people remember.</p></div><section class="feature-panel"><h2>Your field journal</h2>' + (state.journal.length?state.journal.slice().reverse().map(x=>'<p>◇ '+escapeText(x)+'</p>').join(""):'<p>Your story starts here. Discoveries and observations will appear as you explore.</p>') + '</section>';
    } else if (route === "profile") {
      body = '<div class="section-heading"><div class="world-eyebrow">YOUR PRESENCE</div><h1>Profile</h1><p>Your identity is more than a username. It is the trail of things you discover, make, and contribute.</p></div><section class="feature-panel"><div class="profile-name">✳ &nbsp; Wanderer</div><p>Anonymous local session · This device</p><div class="profile-stats"><div><strong>'+state.discoveries.length+'</strong><small>Discoveries</small></div><div><strong>'+state.visitedScenes.length+'</strong><small>Scenes visited</small></div><div><strong>'+state.earnedArtifacts.length+'</strong><small>Artifacts</small></div></div><p>Account creation and cross-device identity are not connected yet.</p></section>';
    } else {
      const copy: Record<string,string> = {messages:"Conversations, invitations, and exchanges connect people across the network.",seeds:"A seed is a beginning: a person, idea, project, place, or initiative that can take root.",guilds:"Voluntary groups organizing around a shared purpose, interest, place, or mission."};
      body = '<div class="section-heading"><div class="world-eyebrow">A PART OF YOUR WORLD</div><h1>'+routeNames[route]+'</h1><p>'+copy[route]+'</p></div><section class="feature-panel"><div class="feature-symbol">'+({messages:"✉",seeds:"✳",guilds:"⚑"} as Record<string,string>)[route]+'</div><h2>'+({messages:"Connection is the beginning.",seeds:"Every great thing starts somewhere.",guilds:"Better things happen together."} as Record<string,string>)[route]+'</h2><p>'+({messages:"Messaging will connect players directly and through their Patches, guilds, and quests.",seeds:"Seeds will let participants create, claim, gift, and develop beginnings across the network.",guilds:"Guilds will give groups tools to organize, create quests, and steward shared resources."} as Record<string,string>)[route]+'</p><small>FOUNDATION PLANNED · NOT YET CONNECTED</small></section><button data-route="home">← Return home</button>';
    }
    root.innerHTML = '<header class="world-header"><button class="world-brand" data-route="home"><b>S·N</b><span>SERENDIPITY NETWORK</span></button><span class="session-indicator">● LOCAL SESSION</span><button id="open-studio-home" class="world-studio">Studio ↗</button><button id="open-chapters-home" class="world-studio">Chapters</button></header><main class="world-shell">' + body + '</main><nav class="world-nav">' + nav + '</nav>';
    root.querySelectorAll<HTMLElement>("[data-route]").forEach(el=>el.addEventListener("click",()=>{route=el.dataset.route||"home";draw();}));
    root.querySelector("#play-chapter")?.addEventListener("click",onPlay);
    root.querySelector("#open-studio-home")?.addEventListener("click",onOpenStudio);
    root.querySelector("#open-chapters-home")?.addEventListener("click",onOpenCatalog);
  };
  draw();
}

function renderCatalog(
  root: HTMLElement,
  runtime: ExperienceRuntime,
  onPlay: () => void,
  onOpenStudio: () => void,
  onHome: () => void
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
      <div class="play-header-actions"><button class="quiet" id="back-home">Home</button><button class="quiet" id="open-studio">Studio ↗</button></div>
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
  root.querySelector<HTMLButtonElement>("#back-home")?.addEventListener("click", onHome);
}
