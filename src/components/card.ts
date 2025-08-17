import { Component } from './component';
import { step } from '@services/reporter/step.decorator';

export class Card extends Component {
  get typeOf(): string {
    return 'card';
  }

  @step('Get card title')
  async getTitle(): Promise<string> {
    const titleLocator = this.page.locator(this.locator).locator('h3, h4, h5, .title, [data-testid="title"]');
    return await titleLocator.textContent() || '';
  }

  @step('Get card author')
  async getAuthor(): Promise<string> {
    const authorLocator = this.page.locator(this.locator).locator('.author, [data-testid="author"]');
    return await authorLocator.textContent() || '';
  }

  @step('Get card ISBN')
  async getISBN(): Promise<string> {
    const isbnLocator = this.page.locator(this.locator).locator('text=/isbn\\s*:\\s*\\d+/i');
    const isbnText = await isbnLocator.textContent() || '';
    return isbnText.replace(/isbn\s*:\s*/i, '').trim();
  }

  @step('Get card page count')
  async getPageCount(): Promise<string> {
    const pageCountLocator = this.page.locator(this.locator).locator('text=/pageCount\\s*:\\s*\\d+/i');
    const pageCountText = await pageCountLocator.textContent() || '';
    return pageCountText.replace(/pageCount\s*:\s*/i, '').trim();
  }

  @step('Get all card text content')
  async getAllText(): Promise<string> {
    return await this.page.locator(this.locator).textContent() || '';
  }
}