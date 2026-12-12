import { expect, test } from '../fixtures/auth.fixture';

test.describe('Catálogo / Búsqueda', () => {
  // ID: CP-CART-001 - Ordenar y filtrar listado de productos por precio (Positivo CA1)
  test('ordenar y filtrar entre 10 y 30', async ({
    user,
    catalogPage,
  }) => {
    await catalogPage.goto();
    expect(await catalogPage.isUserLoggedIn(`${user.firstName} ${user.lastName}`)).toBe(true);
    await catalogPage.selectSortByLabel('Price (Low - High)');
    await catalogPage.setPriceRange(10, 30);

    const prices = await catalogPage.getDisplayedProductPrices();
    expect(prices.length).toBeGreaterThan(0);

    for (const price of prices) {
      expect(price).toBeGreaterThanOrEqual(10);
      expect(price).toBeLessThanOrEqual(30);
    }

    const sortedPrices = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sortedPrices);
  });
});
