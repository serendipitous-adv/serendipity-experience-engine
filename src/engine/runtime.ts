import type { Choice, Condition, Effect, ExperiencePackage, PlayerState, RealWorldAction } from "../types";
import { newPlayerState } from "./state";
import { clearState, loadState, saveState } from "./persistence";

export class ExperienceRuntime {
  readonly package: ExperiencePackage;
  state: PlayerState;

  constructor(pkg: ExperiencePackage) {
    this.package = pkg;
    this.state = loadState(pkg) ?? newPlayerState(pkg);
    this.recordVisit(this.state.currentScene);
    this.checkCompletion();
    this.persist();
  }

  get scene() {
    return this.package.scenes[this.state.currentScene];
  }

  availableChoices(): Choice[] {
    return this.scene.choices.filter(choice =>
      (choice.when ?? []).every(condition => this.testCondition(condition))
    );
  }

  choose(choiceId: string): void {
    const choice = this.availableChoices().find(item => item.id === choiceId);
    if (!choice) throw new Error(`Choice not available: ${choiceId}`);
    for (const effect of choice.effects ?? []) this.applyEffect(effect);
    if (!this.package.scenes[choice.next]) throw new Error(`Unknown scene: ${choice.next}`);
    this.state.currentScene = choice.next;
    this.recordVisit(choice.next);
    this.checkCompletion();
    this.persist();
  }

  interact(hotspotId: string): void {
    const hotspot = this.scene.gameScreen?.hotspots.find(item => item.id === hotspotId);
    if (!hotspot) throw new Error(`Unknown hotspot: ${hotspotId}`);
    const flag = `interacted_${hotspotId}`;
    if (this.state.flags[flag]) return;
    for (const effect of hotspot.effects ?? []) this.applyEffect(effect);
    this.state.flags[flag] = true;
    this.state.journal.push(`Interacted with: ${hotspot.label}`);
    this.persist();
  }

  completeAction(action: RealWorldAction): void {
    if (!this.state.completedActions.includes(action.id)) {
      this.state.completedActions.push(action.id);
      this.state.journal.push(`Completed real-world action: ${action.title}`);
    }
    this.checkCompletion();
    this.persist();
  }

  reset(): void {
    clearState(this.package.id);
    this.state = newPlayerState(this.package);
    this.persist();
  }

  private testCondition(condition: Condition): boolean {
    if ("flag" in condition) return (this.state.flags[condition.flag] ?? false) === (condition.value ?? true);
    if ("hasItem" in condition) return this.state.inventory.includes(condition.hasItem);
    if ("discovered" in condition) return this.state.discoveries.includes(condition.discovered);
    return this.state.completedActions.includes(condition.completedAction);
  }

  private applyEffect(effect: Effect): void {
    switch (effect.type) {
      case "setFlag":
        this.state.flags[effect.key] = effect.value;
        break;
      case "addItem":
        if (!this.state.inventory.includes(effect.id)) this.state.inventory.push(effect.id);
        break;
      case "discover":
        if (!this.state.discoveries.includes(effect.id)) this.state.discoveries.push(effect.id);
        break;
      case "journal":
        this.state.journal.push(effect.text);
        break;
    }
  }

  private recordVisit(sceneId: string): void {
    if (!this.state.visitedScenes.includes(sceneId)) this.state.visitedScenes.push(sceneId);
  }

  private checkCompletion(): void {
    const rule = this.package.completion;
    if (!rule || this.state.completed) return;
    const scenesDone = (rule.requiredScenes ?? []).every(id => this.state.visitedScenes.includes(id));
    const actionsDone = (rule.requiredActions ?? []).every(id => this.state.completedActions.includes(id));
    if (scenesDone && actionsDone) {
      this.state.completed = true;
      if (rule.artifactId && !this.state.earnedArtifacts.includes(rule.artifactId)) {
        this.state.earnedArtifacts.push(rule.artifactId);
      }
    }
  }

  private persist(): void {
    saveState(this.state);
  }
}
