import { test } from '@playwright/test';
import { AppSteps } from '@steps/app.steps';
import { MainPageSteps } from '@steps/main.steps';
import { LibraryPageSteps } from '@steps/library.steps';

export type AppFixtures = {
  app: AppSteps;
  mainPageSteps: MainPageSteps;
  libraryPageSteps: LibraryPageSteps;
};

export const appFixture = test.extend<AppFixtures>({
  mainPageSteps: async ({ page, context }, use) => {
    const mainPageSteps = new MainPageSteps(page, context);
    await use(mainPageSteps);
  },

  libraryPageSteps: async ({ page, context }, use) => {
    const libraryPageSteps = new LibraryPageSteps(page, context);
    await use(libraryPageSteps);
  },
});
