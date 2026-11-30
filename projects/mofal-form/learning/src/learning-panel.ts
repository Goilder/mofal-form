import {
  afterNextRender,
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { LearningService } from './learning.service';

@Component({
  selector: 'mf-learning-panel',
  encapsulation: ViewEncapsulation.None,
  host: { '(document:keydown.escape)': 'escape($event)' },
  template: `
    @if (learning.current(); as step) {
      <aside
        #panel
        class="mf-learning-panel"
        [class.mf-learning-panel-left]="step.alignLeft"
        aria-labelledby="mf-learning-step-title"
        tabindex="-1"
      >
        <header>
          <span>{{ learning.labels.title }} · {{ step.position }}/{{ step.total }}</span>
          <button
            type="button"
            class="mf-learning-close"
            [attr.aria-label]="learning.labels.close"
            (click)="learning.close()"
          >
            ×
          </button>
        </header>
        <h2 id="mf-learning-step-title">{{ step.title }}</h2>
        <p>{{ step.content }}</p>
        <footer>
          <button type="button" [disabled]="step.position === 1" (click)="learning.back()">
            {{ learning.labels.back }}
          </button>
          <button type="button" class="mf-learning-next" (click)="learning.next()">
            {{ step.position === step.total ? learning.labels.finish : learning.labels.next }}
          </button>
        </footer>
      </aside>
    }
  `,
  styles: `
    .mf-learning-highlight {
      outline: 3px solid var(--mf-learning-accent, #5841cf);
      outline-offset: 5px;
    }
    .mf-learning-panel {
      position: fixed;
      inset-inline-end: 1rem;
      bottom: 1rem;
      z-index: 1000;
      box-sizing: border-box;
      width: min(23rem, calc(100vw - 2rem));
      max-height: calc(100dvh - 2rem);
      overflow: auto;
      background: var(--mf-learning-surface, #fff);
      color: var(--mf-learning-text, #1d2540);
      border: 1px solid var(--mf-learning-border, #d6d1e8);
      border-radius: 0.875rem;
      box-shadow: 0 12px 36px #22125729;
      padding: 1rem;
    }
    .mf-learning-panel-left {
      inset-inline: 1rem auto;
    }
    .mf-learning-panel header,
    .mf-learning-panel footer {
      display: flex;
      gap: 0.75rem;
      justify-content: space-between;
      align-items: center;
      margin: 0;
      padding: 0;
    }
    .mf-learning-panel header span {
      font-size: 0.875rem;
    }
    .mf-learning-panel h2 {
      margin: 0.75rem 0 0.375rem;
      font-size: 1.125rem;
    }
    .mf-learning-panel p {
      margin: 0 0 1rem;
      line-height: 1.5;
      white-space: pre-line;
    }
    .mf-learning-panel button {
      background: transparent;
      color: inherit;
      border: 1px solid var(--mf-learning-border, #d6d1e8);
      border-radius: 0.5rem;
      padding: 0.5rem 0.75rem;
      font: inherit;
      cursor: pointer;
    }
    .mf-learning-panel button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .mf-learning-panel button.mf-learning-next {
      background: var(--mf-learning-accent, #5841cf);
      border-color: transparent;
      color: var(--mf-learning-on-accent, #fff);
    }
    .mf-learning-panel button.mf-learning-close {
      font-size: 1.25rem;
      line-height: 1;
    }
  `,
})
export class LearningPanelComponent {
  protected readonly learning = inject(LearningService);
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  constructor() {
    afterNextRender(() => this.learning.startConfiguredTour());
    afterRenderEffect(() => {
      if (this.learning.current()) this.panel()?.nativeElement.focus();
    });
  }

  protected escape(event: Event): void {
    if (event.defaultPrevented || !this.learning.current()) return;
    event.preventDefault();
    this.learning.close();
  }
}
