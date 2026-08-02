import path from 'path';
import { expect, test } from '@playwright/test';

const ingredientsHarPath = path.join(__dirname, 'hars', 'ingredients.har');

const userHarPath = path.join(__dirname, 'hars', 'user.har');

const orderHarPath = path.join(__dirname, 'hars', 'order.har');

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR(ingredientsHarPath, {
      url: '**/api/ingredients',
      notFound: 'abort'
    });

    await page.goto('/');
  });

  test('добавляет булку и начинку в конструктор', async ({ page }) => {
    const bunCard = page.locator('li').filter({
      hasText: 'Тестовая булка'
    });

    const mainCard = page.locator('li').filter({
      hasText: 'Тестовая котлета'
    });

    await bunCard
      .getByRole('button', {
        name: 'Добавить'
      })
      .click();

    await mainCard
      .getByRole('button', {
        name: 'Добавить'
      })
      .click();

    const constructor = page.locator('section').filter({
      has: page.getByRole('button', {
        name: 'Оформить заказ'
      })
    });

    await expect(
      constructor.getByText('Тестовая булка (верх)', {
        exact: true
      })
    ).toBeVisible();

    await expect(
      constructor.getByText('Тестовая булка (низ)', {
        exact: true
      })
    ).toBeVisible();

    await expect(
      constructor.getByText('Тестовая котлета', {
        exact: true
      })
    ).toBeVisible();
  });

  test('открывает данные ингредиента и закрывает модальное окно крестиком', async ({
    page
  }) => {
    const mainCard = page.locator('li').filter({
      hasText: 'Тестовая котлета'
    });

    await mainCard.getByRole('link').click();

    const modalRoot = page.locator('#modals');

    await expect(
      modalRoot.getByRole('heading', {
        name: 'Детали ингредиента',
        exact: true
      })
    ).toBeVisible();

    await expect(
      modalRoot.getByRole('heading', {
        name: 'Тестовая котлета',
        exact: true
      })
    ).toBeVisible();

    await expect(
      modalRoot.getByText('300', {
        exact: true
      })
    ).toBeVisible();

    await expect(
      modalRoot.getByText('20', {
        exact: true
      })
    ).toBeVisible();

    await expect(page).toHaveURL(/\/ingredients\/main-1$/);

    const modalHeader = modalRoot
      .getByRole('heading', {
        name: 'Детали ингредиента',
        exact: true
      })
      .locator('..');

    await modalHeader.getByRole('button').click();

    await expect(modalRoot).toBeEmpty();
    await expect(page).toHaveURL('/');
  });

  test('закрывает модальное окно по клику на оверлей', async ({ page }) => {
    const bunCard = page.locator('li').filter({
      hasText: 'Тестовая булка'
    });

    await bunCard.getByRole('link').click();

    const modalRoot = page.locator('#modals');

    await expect(
      modalRoot.getByRole('heading', {
        name: 'Тестовая булка',
        exact: true
      })
    ).toBeVisible();

    const overlay = page.locator('#modals > div').last();

    await overlay.click({
      position: {
        x: 5,
        y: 5
      }
    });

    await expect(modalRoot).toBeEmpty();
    await expect(page).toHaveURL('/');
  });

  test('оформляет заказ и очищает конструктор', async ({ page, context }) => {
    await page.routeFromHAR(userHarPath, {
      url: '**/api/auth/user',
      notFound: 'abort'
    });

    await page.routeFromHAR(orderHarPath, {
      url: '**/api/orders',
      notFound: 'abort'
    });

    await page.evaluate(() => {
      localStorage.setItem('refreshToken', 'mock-refresh-token');
    });

    await context.addCookies([
      {
        name: 'accessToken',
        value: 'mock-access-token',
        url: 'http://localhost:4000'
      }
    ]);

    await page.reload();

    const bunCard = page.locator('li').filter({
      hasText: 'Тестовая булка'
    });

    const mainCard = page.locator('li').filter({
      hasText: 'Тестовая котлета'
    });

    await bunCard
      .getByRole('button', {
        name: 'Добавить'
      })
      .click();

    await mainCard
      .getByRole('button', {
        name: 'Добавить'
      })
      .click();

    const constructor = page.locator('section').filter({
      has: page.getByRole('button', {
        name: 'Оформить заказ'
      })
    });

    await constructor
      .getByRole('button', {
        name: 'Оформить заказ'
      })
      .click();

    const modalRoot = page.locator('#modals');

    await expect(
      modalRoot.getByRole('heading', {
        name: '123456',
        exact: true
      })
    ).toBeVisible();

    await expect(
      modalRoot.getByText('идентификатор заказа', {
        exact: true
      })
    ).toBeVisible();

    await expect(
      constructor.getByText('Выберите булки', {
        exact: true
      })
    ).toHaveCount(2);

    await expect(
      constructor.getByText('Выберите начинку', {
        exact: true
      })
    ).toBeVisible();

    await expect(
      constructor.getByText('Тестовая котлета', {
        exact: true
      })
    ).toHaveCount(0);

    await modalRoot.getByRole('button').click();

    await expect(modalRoot).toBeEmpty();
  });
});
