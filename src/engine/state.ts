import type { ExperiencePackage, PlayerState } from "../types";

export function newPlayerState(pkg: ExperiencePackage): PlayerState {
  return {
    packageId: pkg.id,
    packageVersion: pkg.version,
    currentScene: pkg.startScene,
    visitedScenes: [pkg.startScene],
    flags: {},
    inventory: [],
    discoveries: [],
    journal: [],
    completedActions: [],
    completed: false,
    earnedArtifacts: [],
    updatedAt: Date.now()
  };
}

export function migrateState(pkg: ExperiencePackage, saved: PlayerState): PlayerState {
  // Version one: preserve progress where possible, but safely return to the start
  // if a content update removed the saved scene.
  const currentScene = pkg.scenes[saved.currentScene] ? saved.currentScene : pkg.startScene;
  return {
    ...newPlayerState(pkg),
    ...saved,
    packageVersion: pkg.version,
    currentScene,
    visitedScenes: saved.visitedScenes.filter(id => Boolean(pkg.scenes[id])),
    updatedAt: Date.now()
  };
}
