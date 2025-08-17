import { test } from '@playwright/test';
import { SocketService } from '@services/socket/socket.service';
import { AuthSocketService } from '@services/auth/auth.socket.service';

export type SocketFixtures = {
  defaultSocket: SocketService;
  authSocketService: AuthSocketService;
};

export const socketFixture = test.extend<SocketFixtures>({
  defaultSocket: async ({}, use) => {
    const socketService = new SocketService('https://gof.work.gd', {
      path: '/v4/socket.io'
    });
    
    await use(socketService);
    
    // Cleanup
    await socketService.disconnect();
  },

  authSocketService: async ({ defaultSocket }, use) => {
    const authService = new AuthSocketService(defaultSocket);
    
    await use(authService);
    
    // Cleanup
    await authService.disconnect();
  },
});
