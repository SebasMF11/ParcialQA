import { Locator, Page } from '@playwright/test';

export class ProductPage {
  private readonly page: Page;
  private readonly productTitle: Locator;
  private readonly quantityInput: Locator;
  private readonly addToCartButton: Locator;
  private readonly confirmationToast: Locator;
  private readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productTitle = page.getByRole('heading', { level: 1 });
    this.quantityInput = page.getByRole('spinbutton');
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.confirmationToast = page.getByRole('alert');
    this.cartLink = page.getByRole('link', { name: 'cart' });
  }

  async getProductName(): Promise<string> {
    await this.productTitle.waitFor({ state: 'visible' });
    return (await this.productTitle.textContent())?.trim() ?? '';
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.waitFor({ state: 'visible' });
    await this.quantityInput.fill(String(quantity));
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
    await this.confirmationToast.waitFor({ state: 'visible' });
    await this.cartLink.waitFor({ state: 'visible' });
  }

  async isConfirmationToastVisible(): Promise<boolean> {
    return this.confirmationToast.isVisible();
  }

  async getConfirmationToastText(): Promise<string> {
    return (await this.confirmationToast.textContent())?.trim() ?? '';
  }

  async getCartCount(): Promise<string> {
    return (await this.cartLink.textContent())?.trim() ?? '';
  }
}
