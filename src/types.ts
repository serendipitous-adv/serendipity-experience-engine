export type Condition =
  | { flag: string; value?: boolean }
  | { hasItem: string }
  | { discovered: string }
  | { completedAction: string };

export type Effect =
  | { type: "setFlag"; key: string; value: boolean }
  | { type: "addItem"; id: string }
  | { type: "discover"; id: string }
  | { type: "journal"; text: string };

export interface Choice {
  id: string;
  label: string;
  next: string;
  when?: Condition[];
  effects?: Effect[];
}

export interface RealWorldAction {
  id: string;
  type: "reflection" | "observe" | "create" | "connect" | "contribute";
  title: string;
  instruction: string;
  safeAlternative?: string;
}

export interface Scene {
  id: string;
  eyebrow?: string;
  title?: string;
  text: string[];
  image?: string;
  imageAlt?: string;
  imageCredit?: string;
  imageSource?: string;
  visualPhase?: "ordinary" | "fracture" | "possibility";
  actions?: RealWorldAction[];
  choices: Choice[];
}

export interface Artifact {
  id: string;
  name: string;
  description: string;
  symbol?: string;
}

export interface CampaignChapter {
  id: string;
  title: string;
  chapterNumber: number;
  totalChapters: number;
  previousPackageId?: string;
  finalArtifactId?: string;
}

export interface ExperiencePackage {
  id: string;
  version: number;
  title: string;
  subtitle: string;
  description: string;
  campaign?: CampaignChapter;
  startScene: string;
  scenes: Record<string, Scene>;
  artifacts?: Record<string, Artifact>;
  completion?: {
    requiredScenes?: string[];
    requiredActions?: string[];
    artifactId?: string;
    endingScene?: string;
  };
}

export interface PlayerState {
  packageId: string;
  packageVersion: number;
  currentScene: string;
  visitedScenes: string[];
  flags: Record<string, boolean>;
  inventory: string[];
  discoveries: string[];
  journal: string[];
  completedActions: string[];
  completed: boolean;
  earnedArtifacts: string[];
  updatedAt: number;
}
