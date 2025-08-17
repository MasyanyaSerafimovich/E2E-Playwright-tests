import { Page } from '@playwright/test';
import { Link } from '@components/link';
import { Card } from '@components/card';

export class LibraryPage {
  public readonly internetSection: Link;
  public readonly htmlCssBook: Link;
  public readonly bookCard: Card;

  constructor(private readonly page: Page) {
    this.internetSection = new Link({
      page: this.page,
      locator: 'text=Internet',
      name: 'Internet section link'
    });

    this.htmlCssBook = new Link({
      page: this.page,
      locator: 'text=Hello! HTML5 & CSS3',
      name: 'HTML5 & CSS3 book link'
    });

    this.bookCard = new Card({
      page: this.page,
      locator: '.book-card, [data-testid="book-card"], .card',
      name: 'Book details card'
    });
  }
}