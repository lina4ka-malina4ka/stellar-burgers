import {
  addIngredient,
  burgerConstructorReducer,
  clearConstructor,
  moveIngredientDown,
  moveIngredientUp,
  removeIngredient
} from '../burgerConstructorSlice';

import type { TConstructorIngredient, TIngredient } from '@utils-types';

const mockBun: TIngredient = {
  _id: 'bun-1',
  name: 'Тестовая булка',
  type: 'bun',
  proteins: 10,
  fat: 5,
  carbohydrates: 30,
  calories: 200,
  price: 100,
  image: 'bun.png',
  image_large: 'bun-large.png',
  image_mobile: 'bun-mobile.png'
};

const mockMain: TIngredient = {
  _id: 'main-1',
  name: 'Тестовая котлета',
  type: 'main',
  proteins: 20,
  fat: 15,
  carbohydrates: 5,
  calories: 300,
  price: 200,
  image: 'main.png',
  image_large: 'main-large.png',
  image_mobile: 'main-mobile.png'
};

const firstIngredient: TConstructorIngredient = {
  ...mockMain,
  id: 'constructor-1'
};

const secondIngredient: TConstructorIngredient = {
  ...mockMain,
  _id: 'main-2',
  name: 'Вторая котлета',
  id: 'constructor-2'
};

describe('burgerConstructorSlice', () => {
  test('возвращает начальное состояние при неизвестном экшене', () => {
    const result = burgerConstructorReducer(undefined, {
      type: 'UNKNOWN'
    });

    expect(result).toEqual({
      bun: null,
      ingredients: []
    });
  });

  test('добавляет булку в конструктор', () => {
    const action = addIngredient(mockBun);

    const result = burgerConstructorReducer(undefined, action);

    expect(result.bun).toEqual(action.payload);

    expect(result.bun).toEqual({
      ...mockBun,
      id: expect.any(String)
    });

    expect(result.ingredients).toEqual([]);
  });

  test('добавляет начинку в массив ингредиентов', () => {
    const action = addIngredient(mockMain);

    const result = burgerConstructorReducer(undefined, action);

    expect(result.bun).toBeNull();

    expect(result.ingredients).toEqual([
      {
        ...mockMain,
        id: action.payload.id
      }
    ]);
  });

  test('удаляет ингредиент по его id', () => {
    const initialState = {
      bun: null,
      ingredients: [firstIngredient, secondIngredient]
    };

    const result = burgerConstructorReducer(
      initialState,
      removeIngredient(firstIngredient.id)
    );

    expect(result.bun).toBeNull();
    expect(result.ingredients).toEqual([secondIngredient]);
  });

  test('перемещает ингредиент вверх', () => {
    const initialState = {
      bun: null,
      ingredients: [firstIngredient, secondIngredient]
    };

    const result = burgerConstructorReducer(initialState, moveIngredientUp(1));

    expect(result.ingredients).toEqual([secondIngredient, firstIngredient]);
  });

  test('перемещает ингредиент вниз', () => {
    const initialState = {
      bun: null,
      ingredients: [firstIngredient, secondIngredient]
    };

    const result = burgerConstructorReducer(
      initialState,
      moveIngredientDown(0)
    );

    expect(result.ingredients).toEqual([secondIngredient, firstIngredient]);
  });

  test('очищает конструктор', () => {
    const initialState = {
      bun: mockBun,
      ingredients: [firstIngredient, secondIngredient]
    };

    const result = burgerConstructorReducer(initialState, clearConstructor());

    expect(result).toEqual({
      bun: null,
      ingredients: []
    });
  });
});
