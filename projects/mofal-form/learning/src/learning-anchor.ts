import {
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  OnChanges,
  OnDestroy,
} from '@angular/core';
import { TourAnchorDirective, TourService } from 'ngx-ui-tour-core';
import { coreAnchor } from './learning.config';
import { LearningService } from './learning.service';

@Directive({
  selector: '[mfLearningAnchor]',
  host: { '[class.mf-learning-highlight]': 'highlighted()' },
})
export class LearningAnchorDirective implements TourAnchorDirective, OnChanges, OnDestroy {
  private readonly core = inject(TourService);
  private readonly learning = inject(LearningService);
  private registeredAnchor?: string;
  readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  readonly id = input.required<string>({ alias: 'mfLearningAnchor' });
  readonly highlighted = computed(() => this.learning.current()?.anchor === this.id());

  ngOnChanges(): void {
    if (this.registeredAnchor) this.core.unregister(this.registeredAnchor);
    const anchor = coreAnchor(this.id());
    this.core.register(anchor, this);
    this.registeredAnchor = anchor;
  }

  ngOnDestroy(): void {
    if (this.registeredAnchor) this.core.unregister(this.registeredAnchor);
  }

  // The renderer updates through the core step events.
  showTourStep(): void {}
  hideTourStep(): void {}
}
