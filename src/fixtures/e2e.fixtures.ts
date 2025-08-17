import { test } from '@playwright/test';
import { AuthSocketService } from '@services/auth/auth.socket.service';
import { SocketService } from '@services/socket/socket.service';
import { MainPageSteps } from '@steps/main.steps';
import { LibraryPageSteps } from '@steps/library.steps';

export type E2EFixtures = {
  registeredUser: { name: string; password: string };
  mainPageSteps: MainPageSteps;
  libraryPageSteps: LibraryPageSteps;
};

export const e2eFixture = test.extend<E2EFixtures>({
  registeredUser: async ({}, use) => {
    // Create socket service for user registration
    const socketService = new SocketService('https://gof.work.gd', {
      path: '/v4/socket.io'
    });
    
    const authService = new AuthSocketService(socketService);
    
    try {
      // Create a new user for each test through the API
      const user = await authService.registerUser();
      await use(user);
    } finally {
      // Cleanup
      await authService.disconnect();
    }
  },

  mainPageSteps: async ({ page, context }, use) => {
    const mainPageSteps = new MainPageSteps(page, context);
    await use(mainPageSteps);
  },

  libraryPageSteps: async ({ page, context }, use) => {
    const libraryPageSteps = new LibraryPageSteps(page, context);
    await use(libraryPageSteps);
  },
});