import { Component } from './component';
import { step } from '@services/reporter/step.decorator';

export class Button extends Component {
  get typeOf(): string {
    return 'button';
  }

  @step('Click button')
  async click(): Promise<void> {
    await this.page.locator(this.locator).click();
  }

  @step('Check if button is visible')
  async isVisible(): Promise<boolean> {
    return await this.page.locator(this.locator).isVisible();
  }

  @step('Check if button is enabled')
  async isEnabled(): Promise<boolean> {
    return await this.page.locator(this.locator).isEnabled();
  }
}