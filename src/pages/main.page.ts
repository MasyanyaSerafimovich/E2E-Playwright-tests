import { Page } from '@playwright/test';
import { Input } from '@components/input';
import { Button } from '@components/button';
import { Link } from '@components/link';

export class MainPage {
  public readonly usernameInput: Input;
  public readonly passwordInput: Input;
  public readonly loginButton: Button;
  public readonly libraryLink: Link;

  constructor(private readonly page: Page) {
    this.usernameInput = new Input({
      page: this.page,
      locator: 'input[placeholder="Enter email address here"]',
      name: 'Username input'
    });

    this.passwordInput = new Input({
      page: this.page,
      locator: 'input[type="password"]',
      name: 'Password input'
    });

    this.loginButton = new Button({
      page: this.page,
      locator: '.inputButton',
      name: 'Login button'
    });

    this.libraryLink = new Link({
      page: this.page,
      locator: 'text=Library',
      name: 'Library navigation link'
    });
  }

  async navigate(): Promise<void> {
    await this.page.goto('https://gof.work.gd');
  }
}