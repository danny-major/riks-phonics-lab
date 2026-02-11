export interface Level {
  id: string;
  promptText: string;
  correctAnswer: string;
  options: string[];
  imageKey: string;
}

export interface PhasePack {
  phase: number;
  title: string;
  description: string;
  levels: Level[];
}
