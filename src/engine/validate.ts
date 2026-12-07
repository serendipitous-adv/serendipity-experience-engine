import type { ExperiencePackage } from "../types";

export function validatePackage(pkg: ExperiencePackage): string[] {
  const errors: string[] = [];
  if (!pkg.id.trim()) errors.push("Package id is required.");
  if (!pkg.title.trim()) errors.push("Package title is required.");
  if (!pkg.scenes[pkg.startScene]) errors.push(`Starting scene "${pkg.startScene}" does not exist.`);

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
