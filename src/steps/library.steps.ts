import { Page, BrowserContext, expect } from '@playwright/test';
import { LibraryPage } from '@pages/library.page';
import { step } from '@services/reporter/step.decorator';

export class LibraryPageSteps {
  private readonly libraryPage: LibraryPage;

  constructor(
    private readonly page: Page,
    private readonly context: BrowserContext
  ) {
    this.libraryPage = new LibraryPage(this.page);
  }

  @step('Select Internet section')
  async selectInternetSection(): Promise<void> {
    await this.libraryPage.internetSection.click();
  }

  @step('Select HTML5 & CSS3 book')
  async selectHtmlCssBook(): Promise<void> {
    await this.libraryPage.htmlCssBook.click();
  }

  @step('Verify book card contains correct title and author')
  async verifyBookCardDetails(): Promise<void> {
    const title = await this.libraryPage.bookCard.getTitle();
    const author = await this.libraryPage.bookCard.getAuthor();
    
    expect(title).toContain('Hello! HTML5 & CSS3');
    expect(author).toContain('Rob Crowther');
  }

  @step('Verify book card contains correct ISBN')
  async verifyBookISBN(): Promise<void> {
    const isbn = await this.libraryPage.bookCard.getISBN();
    expect(isbn).toBe('1935182897');
  }

  @step('Verify book card contains correct page count')
  async verifyBookPageCount(): Promise<void> {
    const pageCount = await this.libraryPage.bookCard.getPageCount();
    expect(pageCount).toBe('325');
  }

  @step('Verify book card contains all required information')
  async verifyAllBookDetails(): Promise<void> {
    const allText = await this.libraryPage.bookCard.getAllText();
    
    expect(allText).toContain('Hello! HTML5 & CSS3');
    expect(allText).toContain('Rob Crowther');
    expect(allText).toContain('isbn : 1935182897');
    expect(allText).toContain('pageCount : 325');
  }
}