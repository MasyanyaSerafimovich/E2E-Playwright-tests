import { Component } from './component';
import { step } from '@services/reporter/step.decorator';

export class Link extends Component {
  get typeOf(): string {
    return 'link';
  }

  @step('Click link')
  async click(): Promise<void> {
    await this.page.locator(this.locator).click();
  }

  @step('Get link text')
  async getText(): Promise<string> {
    return await this.page.locator(this.locator).textContent() || '';
  }

  @step('Check if link is visible')
  async isVisible(): Promise<boolean> {
    return await this.page.locator(this.locator).isVisible();
  }
}