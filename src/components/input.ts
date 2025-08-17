import { Component } from './component';
import { step } from '@services/reporter/step.decorator';

export class Input extends Component {
  get typeOf(): string {
    return 'input';
  }

  @step('Fill input field')
  async fill(value: string): Promise<void> {
    await this.page.locator(this.locator).fill(value);
  }

  @step('Clear input field')
  async clear(): Promise<void> {
    await this.page.locator(this.locator).clear();
  }

  @step('Get input value')
  async getValue(): Promise<string> {
    return await this.page.locator(this.locator).inputValue();
  }
}