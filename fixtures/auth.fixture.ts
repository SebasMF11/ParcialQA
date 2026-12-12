import { test as userTest } from './user.fixture';
import { CatalogPage } from '../pages/catalog.page';
import { LoginPage } from '../pages/login.page';
import { ProductPage } from '../pages/product.page';

interface AuthFixtures {
  loginPage: LoginPage;
  catalogPage: CatalogPage;
  productPage: ProductPage;
  autoLogin: void;
}

export const test = userTest.extend<AuthFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  autoLogin: [
    async ({ user, loginPage }, use) => {
      await loginPage.goto();
      await loginPage.login(user.email, user.password);
      await use();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
