import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { io } from 'socket.io-client';
import { faker } from '@faker-js/faker';
import { MainPageSteps } from '../src/steps/main.steps';
import { LibraryPageSteps } from '../src/steps/library.steps';

test.describe('E2E Tests - Library Book Verification', () => {
  test('Complete user journey: registration via API and library book verification', async ({ page, context }) => {
    await allure.description('End-to-end test covering user registration via WebSocket API and subsequent UI verification of library book details');
    await allure.owner('QA Team');
    await allure.tags('E2E', 'UI', 'Library', 'Books');
    await allure.severity('critical');

    const mainPageSteps = new MainPageSteps(page, context);
    const libraryPageSteps = new LibraryPageSteps(page, context);
    let registeredUser: { name: string; password: string };

    await allure.step('Pre-condition: Register new user via WebSocket API', async () => {
      const socket = io('https://gof.work.gd', {
        path: '/v4/socket.io',
        transports: ['websocket', 'polling']
      });

      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Connection timeout'));
        }, 10000);

        socket.on('connect', () => {
          clearTimeout(timeout);
          resolve(true);
        });

        socket.on('connect_error', (error: any) => {
          clearTimeout(timeout);
          reject(error);
        });
      });

      const messages: any[] = [];
      
      socket.on('p', (message: any) => {
        let parsedMessage = message;
        if (typeof message === 'string') {
          try {
            parsedMessage = JSON.parse(message);
          } catch (e) {
            parsedMessage = message;
          }
        }
        messages.push({ channel: 'p', data: parsedMessage });
      });

      socket.on('m', (message: any) => {
        let parsedMessage = message;
        if (typeof message === 'string') {
          try {
            parsedMessage = JSON.parse(message);
          } catch (e) {
            parsedMessage = message;
          }
        }
        messages.push({ channel: 'm', data: parsedMessage });
      });

      // Wait for secret key
      let secretKeyMessage: any;
      const secretWaitStart = Date.now();
      
      while (Date.now() - secretWaitStart < 15000) {
        secretKeyMessage = messages.find(msg => 
          msg.channel === 'p' && 
          msg.data?.secret_key &&
          typeof msg.data.secret_key === 'string' &&
          msg.data.secret_key.length > 10
        );
        
        if (secretKeyMessage) break;
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      expect(secretKeyMessage).toBeDefined();

      // Register user
      const userName = `test_${Date.now()}_${faker.internet.email()}`;
      const password = faker.internet.password({ length: 12 });
      
      const authRequest = {
        secret_key: secretKeyMessage.data.secret_key,
        type: 'AUTH:register',
        name: userName,
        password: password,
      };

      const messageBefore = messages.length;
      socket.emit('m', authRequest);
      
      // Wait for response
      let responseMessage: any;
      const responseWaitStart = Date.now();
      
      while (Date.now() - responseWaitStart < 10000) {
        responseMessage = messages.slice(messageBefore).find(msg => msg.channel === 'm');
        
        if (responseMessage) break;
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      expect(responseMessage?.data?.success).toBe(true);
      registeredUser = { name: userName, password };
      socket.disconnect();
      
      await allure.attachment('User Registration Result', JSON.stringify({
        email: userName,
        registrationSuccess: true,
        message: responseMessage?.data?.message
      }, null, 2), 'application/json');
    });

    await allure.step('Step 1: Navigate to main page', async () => {
      await mainPageSteps.openPage();
      
      // Take screenshot of login page
      const screenshot = await page.screenshot();
      await allure.attachment('Login Page Screenshot', screenshot, 'image/png');
    });

    await allure.step('Step 2: Login with registered user', async () => {
      await allure.attachment('Login Credentials', JSON.stringify({
        email: registeredUser.name,
        passwordLength: registeredUser.password.length
      }, null, 2), 'application/json');
      
      await mainPageSteps.loginWithUser(registeredUser.name, registeredUser.password);
      
      // Take screenshot after login
      const afterLoginScreenshot = await page.screenshot();
      await allure.attachment('After Login Screenshot', afterLoginScreenshot, 'image/png');
    });

    await allure.step('Step 3: Navigate to Library section', async () => {
      await mainPageSteps.clickLibraryMenu();
      
      // Take screenshot of library page
      const libraryScreenshot = await page.screenshot();
      await allure.attachment('Library Page Screenshot', libraryScreenshot, 'image/png');
    });

    await allure.step('Step 4: Select Internet category', async () => {
      await libraryPageSteps.selectInternetSection();
      
      // Take screenshot of Internet section
      const internetScreenshot = await page.screenshot();
      await allure.attachment('Internet Section Screenshot', internetScreenshot, 'image/png');
    });

    await allure.step('Step 5: Select "Hello! HTML5 & CSS3" book', async () => {
      await libraryPageSteps.selectHtmlCssBook();
      
      // Wait for book details to load
      await page.waitForTimeout(2000);
      
      // Take screenshot of book details
      const bookDetailsScreenshot = await page.screenshot();
      await allure.attachment('Book Details Screenshot', bookDetailsScreenshot, 'image/png');
    });

    await allure.step('Step 6: Verify book details', async () => {
      await libraryPageSteps.verifyAllBookDetails();
      
      await allure.attachment('Book Verification Results', JSON.stringify({
        title: 'Hello! HTML5 & CSS3',
        author: 'Rob Crowther',
        isbn: '1935182897',
        pageCount: '325',
        verificationStatus: 'All details verified successfully'
      }, null, 2), 'application/json');
    });
  });
});