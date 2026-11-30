import { InjectionToken } from '@angular/core';

export interface LearningStep {
  readonly id: string;
  readonly anchor: string;
  readonly title: string;
  readonly content: string;
  readonly route?: string;
  readonly scroll?: boolean;
}

export interface LearningTour {
  readonly id: string;
  readonly version?: number;
  readonly steps: readonly LearningStep[];
}

export interface LearningLabels {
  readonly title: string;
  readonly back: string;
  readonly next: string;
  readonly finish: string;
  readonly close: string;
}

export interface LearningConfig {
  readonly tours: readonly LearningTour[];
  readonly autoStart?: string;
  readonly saveProgress?: boolean;
  readonly storageKey?: string;
  readonly labels?: Partial<LearningLabels>;
}

export const LEARNING_CONFIG = new InjectionToken<LearningConfig>('Mofal learning configuration');

export function coreAnchor(id: string): string {
  return `mf-learning:${id}`;
}
