import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { provideLearning } from 'mofal-form/learning';
import { demoLearning } from './learning.config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter([], withDisabledInitialNavigation()),
    provideLearning(demoLearning),
  ],
};
