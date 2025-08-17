import { Page, BrowserContext, expect } from '@playwright/test';
import { MainPage } from '@pages/main.page';
import { step } from '@services/reporter/step.decorator';

export class MainPageSteps {
  private readonly mainPage: MainPage;

  constructor(
    private readonly page: Page,
    private readonly context: BrowserContext
  ) {
    this.mainPage = new MainPage(this.page);
  }

  @step('Open main page')
  async openPage(): Promise<void> {
    await this.mainPage.navigate();
  }

  @step('Login with user credentials')
  async loginWithUser(username: string, password: string): Promise<void> {
    await this.mainPage.usernameInput.fill(username);
    await this.mainPage.passwordInput.fill(password);
    await this.mainPage.loginButton.click();
    
    // Wait for successful login (page should change or login form should disappear)
    await this.page.waitForTimeout(2000);
  }

  @step('Click Library navigation menu')
  async clickLibraryMenu(): Promise<void> {
    await this.mainPage.libraryLink.click();
  }

  @step('Assert login button is visible')
  async assertLoginButtonIsVisible(): Promise<void> {
    const isVisible = await this.mainPage.loginButton.isVisible();
    expect(isVisible).toBe(true);
  }
}