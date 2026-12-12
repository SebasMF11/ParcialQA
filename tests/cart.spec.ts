import { expect, test } from '../fixtures/auth.fixture';

test.describe('Detalle de Producto / Carrito', () => {
  // ID: CP-CART-002 - Agregar producto con cantidad valida desde su ficha (Positivo - CA2, CA3, CA4)
  test('agregar producto', async ({
    user,
    catalogPage,
    productPage,
  }) => {
    const productName = 'Combination Pliers';
    const quantity = 2;

    await catalogPage.goto();
    expect(await catalogPage.isUserLoggedIn(`${user.firstName} ${user.lastName}`)).toBe(true);

    await catalogPage.openProductByName(productName);
    expect(await productPage.getProductName()).toBe(productName);

    await productPage.setQuantity(quantity);
    await productPage.addToCart();

    expect(await productPage.isConfirmationToastVisible()).toBe(true);
    expect(await productPage.getConfirmationToastText()).toContain(
      'Product added to shopping cart.'
    );
    expect(await productPage.getCartCount()).toBe(String(quantity));
  });
});
