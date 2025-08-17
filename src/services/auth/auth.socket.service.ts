import { faker } from '@faker-js/faker';
import { step } from '../reporter/step.decorator';
import { report } from '../reporter/report';
import { SocketService } from '../socket/socket.service';
import { ClientAuthRequest } from '../../models/websocket.schemas';

export class AuthSocketService {
  private secretKey: string = '';
  private registeredUser: { name: string; password: string } | null = null;

  constructor(private readonly socketService: SocketService) {}

  @step('Register new user via websocket')
  public async registerUser(): Promise<{ name: string; password: string }> {
    // Connect to websocket
    await this.socketService.connect();

    // Wait for locale push
    const localePush = await this.socketService.waitForLocalePush();
    await report.attach(localePush, 'Locale push received');

    // Wait for secret key push
    const tokenMessage = await this.socketService.waitForSecretKeyPush();
    this.secretKey = tokenMessage.secret_key;
    await report.attach({ secret_key: this.secretKey }, 'Secret key received');

    // Generate user credentials
    const userName = faker.internet.userName();
    const password = faker.internet.password({ length: 12 });

    // Create auth request
    const authRequest: ClientAuthRequest = {
      secret_key: this.secretKey,
      type: 'AUTH:register',
      name: userName,
      password: password,
    };

    // Send registration request
    const response = await this.socketService.sendAuthRequest(authRequest);
    
    if (!response.success) {
      throw new Error(`User registration failed: ${(response as any).error}`);
    }

    await report.attach(response, 'Registration response');
    
    this.registeredUser = { name: userName, password };
    
    return this.registeredUser;
  }

  @step('Get registered user credentials')
  public getRegisteredUser(): { name: string; password: string } | null {
    return this.registeredUser;
  }

  @step('Disconnect from websocket')
  public async disconnect(): Promise<void> {
    await this.socketService.disconnect();
  }
}
