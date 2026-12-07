import type { ExperiencePackage } from "../types";

export function validatePackage(pkg: ExperiencePackage): string[] {
  const errors: string[] = [];
  if (!pkg.id.trim()) errors.push("Package id is required.");
  if (!pkg.title.trim()) errors.push("Package title is required.");
  if (!pkg.scenes[pkg.startScene]) errors.push(`Starting scene "${pkg.startScene}" does not exist.`);
  if (!Number.isInteger(pkg.version) || pkg.version < 1) errors.push("Package version must be a positive integer.");
  if (pkg.campaign) {
    if (!pkg.campaign.id.trim()) errors.push("Campaign id is required when chapter metadata is present.");
    if (!pkg.campaign.title.trim()) errors.push("Campaign title is required when chapter metadata is present.");
    if (!Number.isInteger(pkg.campaign.chapterNumber) || pkg.campaign.chapterNumber < 1) errors.push("Campaign chapter number must be a positive integer.");
    if (!Number.isInteger(pkg.campaign.totalChapters) || pkg.campaign.totalChapters < pkg.campaign.chapterNumber) errors.push("Campaign total chapters must be at least the current chapter number.");
    if (pkg.campaign.finalArtifactId && !pkg.artifacts?.[pkg.campaign.finalArtifactId]) errors.push(`Campaign references missing final artifact "${pkg.campaign.finalArtifactId}".`);
  }

  for (const [key, scene] of Object.entries(pkg.scenes)) {
    if (key !== scene.id) errors.push(`Scene dictionary key "${key}" does not match scene id "${scene.id}".`);
    for (const choice of scene.choices) {
      if (!pkg.scenes[choice.next]) errors.push(`Scene "${scene.id}" choice "${choice.id}" points to missing scene "${choice.next}".`);
    }
    for (const action of scene.actions ?? []) {
      if (!action.id || !action.title || !action.instruction) errors.push(`Scene "${scene.id}" has an incomplete real-world action.`);
    }
  }

  const rule = pkg.completion;
  if (rule?.artifactId && !pkg.artifacts?.[rule.artifactId]) {
    errors.push(`Completion references missing artifact "${rule.artifactId}".`);
  }
  for (const sceneId of rule?.requiredScenes ?? []) {
    if (!pkg.scenes[sceneId]) errors.push(`Completion requires missing scene "${sceneId}".`);
  }
  const actionIds = new Set(Object.values(pkg.scenes).flatMap(scene => (scene.actions ?? []).map(action => action.id)));
  for (const actionId of rule?.requiredActions ?? []) {
    if (!actionIds.has(actionId)) errors.push(`Completion requires missing action "${actionId}".`);
  }
  return errors;
}
