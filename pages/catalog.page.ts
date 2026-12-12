import { Locator, Page, Response } from '@playwright/test';

export class CatalogPage {
  private readonly page: Page;
  private readonly sortSelect: Locator;
  private readonly priceSlider: Locator;
  private readonly minPriceHandle: Locator;
  private readonly maxPriceHandle: Locator;
  private readonly productCards: Locator;
  private readonly productPrices: Locator;
  private readonly signInLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sortSelect = page.getByRole('combobox', { name: 'sort' });
    this.priceSlider = page.locator('ngx-slider');
    this.minPriceHandle = page.getByRole('slider', { name: 'ngx-slider', exact: true });
    this.maxPriceHandle = page.getByRole('slider', { name: 'ngx-slider-max', exact: true });
    this.productCards = page.locator('a.card[data-test^="product-"]');
    this.productPrices = page.locator('[data-test="product-price"]');
    this.signInLink = page.getByRole('link', { name: 'Sign in' });
  }

  async goto(): Promise<void> {
    const productsResponse = this.waitForProductsResponse();
    await this.page.goto('/');
    await productsResponse;
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async isUserLoggedIn(fullName?: string): Promise<boolean> {
    if (fullName) {
      return this.page.getByRole('button', { name: fullName }).isVisible();
    }
    return !(await this.signInLink.isVisible());
  }

  async selectSortByLabel(label: string): Promise<void> {
    const productsResponse = this.waitForProductsResponse();
    await this.sortSelect.selectOption({ label });
    await productsResponse;
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async setPriceRange(minPrice: number, maxPrice: number): Promise<void> {
    await this.priceSlider.scrollIntoViewIfNeeded();
    await this.moveSliderHandle(this.minPriceHandle, minPrice);
    await this.moveSliderHandle(this.maxPriceHandle, maxPrice);
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async getDisplayedProductPrices(): Promise<number[]> {
    const rawPrices = await this.productPrices.allTextContents();
    return rawPrices.map((text) => Number(text.replace(/[^0-9.]/g, '')));
  }

  async openProductByName(productName: string): Promise<void> {
    await Promise.all([
      this.page.waitForURL('**/product/*'),
      this.page.getByRole('heading', { name: productName, exact: true }).click(),
    ]);
  }

  private async waitForProductsResponse(): Promise<Response> {
    return this.page.waitForResponse(
      (response) =>
        response.url().includes('/products') &&
        response.request().method() === 'QUERY' &&
        response.status() === 200
    );
  }

  private async moveSliderHandle(handle: Locator, targetValue: number): Promise<void> {
    const sliderBox = await this.priceSlider.boundingBox();
    const handleBox = await handle.boundingBox();
    if (!sliderBox || !handleBox) {
      throw new Error('Price slider bounding box is not available.');
    }

    const minBound = Number((await handle.getAttribute('aria-valuemin')) ?? '0');
    const maxBound = Number((await handle.getAttribute('aria-valuemax')) ?? '200');
    const trackStart = sliderBox.x + handleBox.width / 2;
    const trackWidth = sliderBox.width - handleBox.width;
    const ratio = (targetValue - minBound) / (maxBound - minBound);
    const targetX = trackStart + trackWidth * ratio;
    const centerY = handleBox.y + handleBox.height / 2;

    const dragResponse = this.waitForProductsResponse();
    await this.page.mouse.move(handleBox.x + handleBox.width / 2, centerY);
    await this.page.mouse.down();
    await this.page.mouse.move(targetX, centerY, { steps: 5 });
    await this.page.mouse.up();
    await dragResponse;

    let currentValue = Number(await handle.getAttribute('aria-valuenow'));
    if (currentValue !== targetValue) {
      await handle.focus();
      while (currentValue !== targetValue) {
        const key = currentValue < targetValue ? 'ArrowRight' : 'ArrowLeft';
        const stepResponse = this.waitForProductsResponse();
        await this.page.keyboard.press(key);
        await stepResponse;
        currentValue = Number(await handle.getAttribute('aria-valuenow'));
      }
    }
  }
}
