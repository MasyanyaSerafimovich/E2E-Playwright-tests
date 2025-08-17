import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';
import { io } from 'socket.io-client';
import { faker } from '@faker-js/faker';
import { 
  LocalePushSchema, 
  BackendTokenMessageSchema, 
  BackendResponseSchema 
} from '../src/models/websocket.schemas';

test.describe('API Tests - WebSocket Communication', () => {
  test('Verify WebSocket connection and user registration process', async () => {
    await allure.description('Test verifies complete WebSocket API flow including connection, message validation, and user registration');
    await allure.owner('QA Team');
    await allure.tags('API', 'WebSocket', 'Registration');
    await allure.severity('critical');

    let socket: any;
    let messages: any[] = [];
    let registeredUser: { name: string; password: string };

    await allure.step('Step 1: Establish WebSocket connection', async () => {
      socket = io('https://gof.work.gd', {
        path: '/v4/socket.io',
        transports: ['websocket', 'polling']
      });

      await allure.attachment('Connection Config', JSON.stringify({
        url: 'https://gof.work.gd',
        transports: ['websocket', 'polling']
      }, null, 2), 'application/json');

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

      socket.on('p', (message: any) => {
        let parsedMessage = message;
        if (typeof message === 'string') {
          try {
            parsedMessage = JSON.parse(message);
          } catch (e) {
            parsedMessage = message;
          }
        }
        messages.push({ channel: 'p', data: parsedMessage, timestamp: new Date().toISOString() });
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
        messages.push({ channel: 'm', data: parsedMessage, timestamp: new Date().toISOString() });
      });
    });

    let localeMessage: any;
    await allure.step('Step 2: Verify locale push message (en)', async () => {
      const startTime = Date.now();
      
      while (Date.now() - startTime < 5000) {
        localeMessage = messages.find(msg => 
          msg.channel === 'p' && 
          msg.data?.type === 'locale' && 
          msg.data?.data === 'en'
        );
        
        if (localeMessage) break;
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      expect(localeMessage).toBeDefined();
      await allure.attachment('Locale Push Message', JSON.stringify(localeMessage, null, 2), 'application/json');
      
      // Validate locale push schema
      const localeValidation = LocalePushSchema.safeParse(localeMessage?.data);
      expect(localeValidation.success).toBe(true);
      await allure.attachment('Locale Schema Validation', JSON.stringify({
        isValid: localeValidation.success,
        data: localeMessage?.data,
        schema: 'LocalePushSchema'
      }, null, 2), 'application/json');
    });

    let secretKeyMessage: any;
    await allure.step('Step 3: Verify secret key push message', async () => {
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
      expect(secretKeyMessage?.data?.secret_key).toBeTruthy();
      
      await allure.attachment('Secret Key Message', JSON.stringify({
        ...secretKeyMessage,
        data: {
          ...secretKeyMessage.data,
          secret_key: '***HIDDEN***'  // Hide actual key in report
        }
      }, null, 2), 'application/json');
      
      // Validate secret key push schema
      const secretValidation = BackendTokenMessageSchema.safeParse(secretKeyMessage?.data);
      expect(secretValidation.success).toBe(true);
      await allure.attachment('Secret Key Schema Validation', JSON.stringify({
        isValid: secretValidation.success,
        schema: 'BackendTokenMessageSchema',
        hasSecretKey: !!secretKeyMessage?.data?.secret_key
      }, null, 2), 'application/json');
    });

    await allure.step('Step 4: Register new user using secret key', async () => {
      const userName = `test_${Date.now()}_${faker.internet.email()}`;
      const password = faker.internet.password({ length: 12 });
      
      const authRequest = {
        secret_key: secretKeyMessage.data.secret_key,
        type: 'AUTH:register',
        name: userName,
        password: password,
      };

      await allure.attachment('Registration Request', JSON.stringify({
        ...authRequest,
        secret_key: '***HIDDEN***',
        password: '***HIDDEN***'
      }, null, 2), 'application/json');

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

      expect(responseMessage).toBeDefined();
      await allure.attachment('Registration Response', JSON.stringify(responseMessage, null, 2), 'application/json');
      
      // Validate response schema
      const responseValidation = BackendResponseSchema.safeParse(responseMessage?.data);
      expect(responseValidation.success).toBe(true);
      await allure.attachment('Response Schema Validation', JSON.stringify({
        isValid: responseValidation.success,
        schema: 'BackendResponseSchema',
        success: responseMessage?.data?.success
      }, null, 2), 'application/json');
      
      // Check if registration was successful
      if (!responseMessage?.data?.success) {
        await allure.attachment('Registration Error', JSON.stringify(responseMessage?.data, null, 2), 'application/json');
        console.log('Registration failed:', responseMessage?.data);
      }
      expect(responseMessage?.data?.success).toBe(true);
      
      registeredUser = { name: userName, password };
      await allure.attachment('Registered User', JSON.stringify({
        name: userName,
        password: '***HIDDEN***'
      }, null, 2), 'application/json');
    });

    await allure.step('Step 5: Clean up connection', async () => {
      socket.disconnect();
      await allure.attachment('All Messages Log', JSON.stringify(messages, null, 2), 'application/json');
    });
  });
});