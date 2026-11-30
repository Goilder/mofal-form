# Learning tours for Angular and Electron

`mofal-form/learning` adds a guided walkthrough to an Angular 21 renderer. It uses [ngx-ui-tour-core 16](https://www.npmjs.com/package/ngx-ui-tour-core/v/16.0.0) for anchors, step transitions, scrolling, and route navigation. The same entry point works in an Angular browser app and in an Electron renderer. The tour uses standard renderer APIs and ships its own panel.

## Try the demo

From the repository root, run:

```sh
npm ci
npm run build:lib
npm start
```

Choose **Take the form tour**. Step through the name, email, message, and submit controls. You can close the panel, reopen it at the last viewed step, or finish the tour. The working configuration lives in [learning.config.ts](../../projects/demo/src/app/learning.config.ts).

To open the same demo as an Electron app:

```sh
npm run build:electron
npx --yes electron examples/electron/main.cjs
```

The Electron build uses a relative base URL so the window can load the files directly. The [launcher](../../examples/electron/main.cjs) creates a sandboxed window with context isolation enabled and Node integration disabled. The learning module uses no preload bridge or IPC.

## Set up a tour in your renderer

Install `ngx-ui-tour-core@^16` alongside the Mofal Form package. An Angular 21 app also needs `@angular/router` and RxJS 7. To create the Mofal Form installable archive from this checkout, run `npm run build:lib` and then `npm pack ./dist/mofal-form`.

Keep tour IDs, step order, text, optional routes, and progress settings in one file:

```ts
// learning.config.ts
import type { LearningConfig } from 'mofal-form/learning';

export const learningConfig = {
  storageKey: 'my-app-learning',
  saveProgress: true,
  labels: { title: 'Quick start', finish: 'Done' },
  tours: [
    {
      id: 'workspace',
      version: 1,
      steps: [
        {
          id: 'open',
          anchor: 'open-project',
          title: 'Open a project',
          content: 'Choose an existing folder to start.',
        },
        {
          id: 'settings',
          anchor: 'workspace-settings',
          title: 'Review workspace settings',
          content: 'Set the defaults used by this workspace.',
          route: '/settings',
        },
      ],
    },
  ],
} satisfies LearningConfig;
```

Register `provideLearning(learningConfig)` alongside the app's router in `ApplicationConfig.providers`. For an Electron app that loads routes from a local file, use `provideRouter(routes, withHashLocation())`. For an app with a single screen and no routed steps, `provideRouter([], withDisabledInitialNavigation())` is enough.

Import `LearningPanelComponent` once into the app shell and add `<mf-learning-panel />` to its template. Import `LearningAnchorDirective` into components that have target controls. Anchor attributes match the `anchor` values in the config:

```html
<button type="button" mfLearningAnchor="open-project">Open project</button>
```

For the routed step above, put `mfLearningAnchor="workspace-settings"` in the settings component's template. Each anchor ID identifies a single mounted element. Make sure the target is rendered by the time the route has loaded. A missing anchor ends that tour.

Set `scroll: false` on a step when the renderer already manages where the target appears.

To launch from a template, expose `inject(LearningService)` as `learning` and call `learning.start('workspace')` from the click handler. Add `autoStart: 'workspace'` to the config to launch on the first render instead. An automatic tour is skipped after completion.

| Setting or action | Behavior |
| --- | --- |
| `tours` | Choose among named step sequences with `start(id)`. Only one sequence runs at a time. |
| `version` | Increment a tour's version to give its revised steps a fresh progress record. |
| `saveProgress` | Defaults to `true`. Progress is stored in renderer `localStorage`, with an in-memory fallback. Set `false` for in-memory progress only. |
| `storageKey` | Namespaces progress by app. It is combined with tour ID and version. |
| `labels` | Override the panel title and the Back, Next, Finish, and Close labels. |
| `start(id, { restart: true })` | Start a previously viewed tour at step one. |
| Close or Escape | Close the panel and remember the current step for the next launch. |
| Finish | Mark the sequence complete and restore focus to the launch control when it still exists. |

The panel uses `--mf-learning-accent`, `--mf-learning-on-accent`, `--mf-learning-surface`, `--mf-learning-text`, and `--mf-learning-border` for theming.
