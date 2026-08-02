import { fetchIngredients, ingredientsReducer } from '../ingredientsSlice';

import type { TIngredient } from '@utils-types';

const mockIngredient: TIngredient = {
  _id: 'ingredient-1',
  name: 'Тестовая котлета',
  type: 'main',
  proteins: 10,
  fat: 20,
  carbohydrates: 30,
  calories: 400,
  price: 500,
  image: 'test-image.png',
  image_large: 'test-image-large.png',
  image_mobile: 'test-image-mobile.png'
};

describe('ingredientsSlice', () => {
  test('возвращает начальное состояние при неизвестном экшене', () => {
    const result = ingredientsReducer(undefined, {
      type: 'UNKNOWN'
    });

    expect(result).toEqual({
      ingredients: [],
      isIngredientsLoading: false,
      error: null
    });
  });

  test('устанавливает состояние загрузки при fetchIngredients.pending', () => {
    const initialState = {
      ingredients: [],
      isIngredientsLoading: false,
      error: 'Предыдущая ошибка'
    };

    const action = fetchIngredients.pending('test-request-id', undefined);

    const result = ingredientsReducer(initialState, action);

    expect(result).toEqual({
      ingredients: [],
      isIngredientsLoading: true,
      error: null
    });
  });

  test('сохраняет ингредиенты при fetchIngredients.fulfilled', () => {
    const initialState = {
      ingredients: [],
      isIngredientsLoading: true,
      error: null
    };

    const action = fetchIngredients.fulfilled(
      [mockIngredient],
      'test-request-id',
      undefined
    );

    const result = ingredientsReducer(initialState, action);

    expect(result).toEqual({
      ingredients: [mockIngredient],
      isIngredientsLoading: false,
      error: null
    });
  });

  test('сохраняет ошибку при fetchIngredients.rejected', () => {
    const initialState = {
      ingredients: [],
      isIngredientsLoading: true,
      error: null
    };

    const action = fetchIngredients.rejected(
      new Error('Ошибка сети'),
      'test-request-id',
      undefined
    );

    const result = ingredientsReducer(initialState, action);

    expect(result).toEqual({
      ingredients: [],
      isIngredientsLoading: false,
      error: 'Ошибка сети'
    });
  });
});
