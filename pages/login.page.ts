import { Locator, Page } from '@playwright/test';

export class LoginPage {
  private readonly page: Page;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitButton: Locator;
  private readonly signInLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel('Email address *');
    this.passwordInput = page.getByLabel('Password *');
    this.submitButton = page.getByRole('button', { name: 'Login' });
    this.signInLink = page.getByRole('link', { name: 'Sign in' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/auth/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await Promise.all([
      this.page.waitForURL('**/account'),
      this.submitButton.click(),
    ]);
    await this.signInLink.waitFor({ state: 'hidden' });
    await this.page.getByRole('heading', { name: 'My account' }).waitFor({ state: 'visible' });
  }
}
