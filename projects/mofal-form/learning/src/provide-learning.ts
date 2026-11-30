import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { TourService, UI_TOUR_OPTIONS } from 'ngx-ui-tour-core';
import { LEARNING_CONFIG, LearningConfig } from './learning.config';
import { LearningService } from './learning.service';

export function provideLearning(config: LearningConfig): EnvironmentProviders {
  const tourIds = new Set<string>();
  for (const tour of config.tours) {
    if (!tour.id.trim() || tourIds.has(tour.id) || !tour.steps.length) {
      throw new Error(`Invalid or duplicate learning tour "${tour.id}".`);
    }
    tourIds.add(tour.id);

    const stepIds = new Set<string>();
    for (const step of tour.steps) {
      if (!step.id.trim() || !step.anchor.trim() || stepIds.has(step.id)) {
        throw new Error(`Invalid or duplicate step "${step.id}" in learning tour "${tour.id}".`);
      }
      stepIds.add(step.id);
    }
  }
  if (config.autoStart !== undefined && !tourIds.has(config.autoStart)) {
    throw new Error(`Unknown automatic learning tour "${config.autoStart}".`);
  }

  return makeEnvironmentProviders([
    { provide: LEARNING_CONFIG, useValue: config },
    { provide: UI_TOUR_OPTIONS, useValue: { smoothScroll: false, disablePageScrolling: false } },
    TourService,
    LearningService,
  ]);
}
