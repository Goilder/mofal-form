import { DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IStepOption, TourService, TourState } from 'ngx-ui-tour-core';
import { coreAnchor, LEARNING_CONFIG, LearningLabels, LearningTour } from './learning.config';

interface Presentation {
  readonly anchor: string;
  readonly title: string;
  readonly content: string;
  readonly position: number;
  readonly total: number;
  readonly alignLeft: boolean;
}

interface Progress {
  readonly step: string;
  readonly completed: boolean;
}

@Injectable()
export class LearningService {
  private readonly core = inject(TourService<IStepOption>);
  private readonly config = inject(LEARNING_CONFIG);
  private readonly document = inject(DOCUMENT);
  private readonly presentation = signal<Presentation | null>(null);
  private readonly memory = new Map<string, Progress>();
  private activeTour?: LearningTour;
  private returnFocus?: HTMLElement;

  readonly current = this.presentation.asReadonly();
  readonly labels: LearningLabels = {
    title: 'Guided tour',
    back: 'Back',
    next: 'Next',
    finish: 'Finish',
    close: 'Close',
    ...this.config.labels,
  };

  constructor() {
    this.core.stepShow$.pipe(takeUntilDestroyed()).subscribe(({ step }) => {
      const tour = this.activeTour;
      if (!tour || this.core.getStatus() !== TourState.ON || this.core.currentStep !== step) return;
      const index = tour.steps.findIndex(({ id }) => id === step.stepId);
      if (index < 0) return;

      const item = tour.steps[index];
      const target: HTMLElement | undefined =
        this.core.anchors[coreAnchor(item.anchor)]?.element.nativeElement;
      if (!target) return;
      const bounds = target.getBoundingClientRect();
      const width = this.document.defaultView?.innerWidth ?? 0;
      this.presentation.set({
        anchor: item.anchor,
        title: item.title,
        content: item.content,
        position: index + 1,
        total: tour.steps.length,
        alignLeft: bounds.left + bounds.width / 2 > width / 2,
      });
      this.write(tour, { step: item.id, completed: false });
    });
    this.core.stepHide$.pipe(takeUntilDestroyed()).subscribe(() => this.presentation.set(null));
    this.core.anchorUnregister$.pipe(takeUntilDestroyed()).subscribe((id) => {
      const current = this.current();
      if (current && id === coreAnchor(current.anchor)) this.close();
    });
    this.core.end$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.presentation.set(null);
      this.activeTour = undefined;
      if (this.returnFocus?.isConnected) this.returnFocus.focus();
      this.returnFocus = undefined;
    });
  }

  start(id: string, options: { restart?: boolean } = {}): boolean {
    const tour = this.config.tours.find((item) => item.id === id);
    if (!tour || this.activeTour || !this.document.defaultView) return false;

    const saved = options.restart ? undefined : this.read(tour);
    const startAt =
      saved && !saved.completed && tour.steps.some(({ id }) => id === saved.step) ? saved.step : 0;
    this.activeTour = tour;
    this.returnFocus =
      this.document.activeElement instanceof HTMLElement ? this.document.activeElement : undefined;
    this.core.initialize(
      tour.steps.map((step) => ({
        stepId: step.id,
        anchorId: coreAnchor(step.anchor),
        route: step.route,
        disableScrollToAnchor: step.scroll === false,
      })),
    );
    this.core.startAt(startAt);
    return true;
  }

  startConfiguredTour(): void {
    const tour = this.config.tours.find(({ id }) => id === this.config.autoStart);
    if (tour && !this.read(tour)?.completed) this.start(tour.id);
  }

  back(): void {
    const current = this.current();
    if (current && current.position > 1) this.core.prev();
  }

  next(): void {
    const current = this.current();
    const tour = this.activeTour;
    if (!current || !tour) return;
    if (current.position < current.total) {
      this.core.next();
      return;
    }
    this.write(tour, { step: tour.steps[current.position - 1].id, completed: true });
    this.close();
  }

  close(): void {
    if (this.activeTour) this.core.end();
  }

  private key(tour: LearningTour): string {
    return JSON.stringify([this.config.storageKey ?? 'mofal-learning', tour.id, tour.version ?? 1]);
  }

  private read(tour: LearningTour): Progress | undefined {
    const key = this.key(tour);
    const cached = this.memory.get(key);
    if (cached || this.config.saveProgress === false) return cached;
    try {
      const value = this.document.defaultView?.localStorage.getItem(key);
      const data: unknown = value ? JSON.parse(value) : null;
      if (
        data &&
        typeof data === 'object' &&
        'step' in data &&
        'completed' in data &&
        typeof data.step === 'string' &&
        typeof data.completed === 'boolean'
      ) {
        return { step: data.step, completed: data.completed };
      }
    } catch {
      // Some renderer origins or privacy settings block storage.
    }
    return undefined;
  }

  private write(tour: LearningTour, progress: Progress): void {
    const key = this.key(tour);
    this.memory.set(key, progress);
    if (this.config.saveProgress === false) return;
    try {
      this.document.defaultView?.localStorage.setItem(key, JSON.stringify(progress));
    } catch {
      // Keep progress in memory when storage is unavailable.
    }
  }
}
