import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { LearningAnchorDirective, LearningService, provideLearning } from 'mofal-form/learning';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

@Component({
  imports: [LearningAnchorDirective],
  template: '<button mfLearningAnchor="home">Home</button>',
})
class Home {}

@Component({
  imports: [LearningAnchorDirective],
  template: '<button mfLearningAnchor="settings">Settings</button>',
})
class Settings {}

@Component({
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class Shell {}

describe('routed learning tour', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it('uses anchors across route changes and resumes the last viewed step', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Home },
          { path: 'settings', component: Settings },
        ]),
        provideLearning({
          saveProgress: false,
          tours: [
            {
              id: 'workspace',
              steps: [
                {
                  id: 'home',
                  anchor: 'home',
                  title: 'Home',
                  content: 'Start here.',
                  route: '/',
                  scroll: false,
                },
                {
                  id: 'settings',
                  anchor: 'settings',
                  title: 'Settings',
                  content: 'Set defaults.',
                  route: '/settings',
                  scroll: false,
                },
              ],
            },
          ],
        }),
      ],
    });
    const shell = TestBed.createComponent(Shell);
    const router = TestBed.inject(Router);
    const learning = TestBed.inject(LearningService);
    shell.detectChanges();
    await router.navigateByUrl('/');
    shell.detectChanges();

    expect(learning.start('workspace')).toBe(true);
    await vi.waitFor(() => expect(learning.current()?.title).toBe('Home'));
    learning.next();
    await vi.waitFor(() => expect(learning.current()?.title).toBe('Settings'));
    expect(router.url).toBe('/settings');

    learning.back();
    await vi.waitFor(() => expect(learning.current()?.title).toBe('Home'));
    expect(router.url).toBe('/');
    learning.next();
    await vi.waitFor(() => expect(learning.current()?.title).toBe('Settings'));
    learning.close();

    expect(learning.current()).toBeNull();
    expect(learning.start('workspace')).toBe(true);
    await vi.waitFor(() => expect(learning.current()?.title).toBe('Settings'));
    learning.next();
    expect(learning.current()).toBeNull();
  });
});
