import { test as base } from '@playwright/test';

export interface TestUser {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

const REGISTER_API_URL = 'https://api.practicesoftwaretesting.com/users/register';

export const test = base.extend<{ user: TestUser }>({
  user: async ({ request }, use) => {
    const uniqueSuffix = `${Date.now()}.${Math.floor(Math.random() * 10000)}`;
    const user: TestUser = {
      firstName: 'QA',
      lastName: 'Tester',
      email: `qa.customer.${uniqueSuffix}@example.com`,
      password: 'TestUser#2026!',
    };

    const response = await request.post(REGISTER_API_URL, {
      data: {
        first_name: user.firstName,
        last_name: user.lastName,
        dob: '1995-05-15',
        phone: '3001234567',
        email: user.email,
        password: user.password,
        address: {
          street: 'Calle 123',
          city: 'Bogota',
          state: 'Cundinamarca',
          country: 'CO',
          postal_code: '110111',
        },
      },
    });

    if (!response.ok()) {
      throw new Error(
        `Failed to register test user (${response.status()}): ${await response.text()}`
      );
    }

    await use(user);
  },
});

export { expect } from '@playwright/test';
