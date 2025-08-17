import { step } from '../reporter/step.decorator';
import { report } from '../reporter/report';
import { io, Socket } from 'socket.io-client';
import { 
  BackendTokenMessage, 
  BackendResponse,
  ClientAuthRequest,
  BackendTokenMessageSchema,
  LocalePushSchema,
  BackendResponseSchema
} from '../../models/websocket.schemas';

export class SocketService {
  private readonly socket: Socket;
  private receivedMessages: any[] = [];

  public constructor(
    private readonly url: string,
    private readonly options: any = {},
  ) {
    this.socket = io(this.url, this.options);
    this.setupMessageHandlers();
  }

  private setupMessageHandlers(): void {
    this.socket.on('p', (message) => {
      let parsedMessage = message;
      if (typeof message === 'string') {
        try {
          parsedMessage = JSON.parse(message);
        } catch (e) {
          parsedMessage = message;
        }
      }
      this.receivedMessages.push({ channel: 'p', data: parsedMessage });
    });

    this.socket.on('m', (message) => {
      let parsedMessage = message;
      if (typeof message === 'string') {
        try {
          parsedMessage = JSON.parse(message);
        } catch (e) {
          parsedMessage = message;
        }
      }
      this.receivedMessages.push({ channel: 'm', data: parsedMessage });
    });
  }

  public async isConnected(): Promise<boolean> {
    return this.socket.connected;
  }

  @step('Connect to socket')
  public async connect(): Promise<void> {
    await report.attach(this.options, 'Socket options');
    
    return new Promise((resolve, reject) => {
      this.socket.on('connect', () => {
        resolve();
      });
      
      this.socket.on('connect_error', (error) => {
        reject(error);
      });
      
      if (!this.socket.connected) {
        this.socket.connect();
      } else {
        resolve();
      }
    });
  }

  @step('Disconnect from socket')
  public async disconnect(): Promise<void> {
    if (await this.isConnected()) {
      this.socket.disconnect();
    }
  }

  @step('Wait for locale push message')
  public async waitForLocalePush(timeoutMs: number = 10000): Promise<any> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeoutMs) {
      const localeMessage = this.receivedMessages.find(msg => 
        msg.channel === 'p' && 
        msg.data?.type === 'locale' && 
        msg.data?.data === 'en'
      );
      
      if (localeMessage) {
        await report.attach(localeMessage.data, 'Received locale push');
        
        // Validate schema
        const validation = LocalePushSchema.safeParse(localeMessage.data);
        if (!validation.success) {
          throw new Error(`Locale push validation failed: ${validation.error.message}`);
        }
        
        return localeMessage.data;
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    throw new Error('Locale push not received within timeout');
  }

  @step('Wait for secret key push message')
  public async waitForSecretKeyPush(timeoutMs: number = 15000): Promise<BackendTokenMessage> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeoutMs) {
      const secretKeyMessage = this.receivedMessages.find(msg => 
        msg.channel === 'p' && 
        msg.data?.secret_key &&
        typeof msg.data.secret_key === 'string' &&
        msg.data.secret_key.length > 10
      );
      
      if (secretKeyMessage) {
        await report.attach(secretKeyMessage.data, 'Received secret key push');
        
        // Validate schema
        const validation = BackendTokenMessageSchema.safeParse(secretKeyMessage.data);
        if (!validation.success) {
          throw new Error(`Secret key push validation failed: ${validation.error.message}`);
        }
        
        return secretKeyMessage.data;
      }
      
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    throw new Error('Secret key push not received within timeout');
  }

  @step('Send authentication request')
  public async sendAuthRequest(authRequest: ClientAuthRequest): Promise<BackendResponse> {
    await report.attach(authRequest, 'Auth request data');
    
    // Clear previous response messages
    this.receivedMessages = this.receivedMessages.filter(msg => msg.channel !== 'm');
    
    this.socket.emit('m', authRequest);
    
    // Wait for response
    const startTime = Date.now();
    const timeoutMs = 10000;
    
    while (Date.now() - startTime < timeoutMs) {
      const responseMessage = this.receivedMessages.find(msg => msg.channel === 'm');
      
      if (responseMessage) {
        await report.attach(responseMessage.data, 'Auth response data');
        
        // Validate schema
        const validation = BackendResponseSchema.safeParse(responseMessage.data);
        if (!validation.success) {
          throw new Error(`Auth response validation failed: ${validation.error.message}`);
        }
        
        return responseMessage.data;
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    throw new Error('Auth response not received within timeout');
  }

  public getReceivedMessages(): any[] {
    return [...this.receivedMessages];
  }
}
