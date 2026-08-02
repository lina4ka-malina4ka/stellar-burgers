import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getIngredientsApi } from '@api';
import type { TIngredient } from '@utils-types';
import type { RootState } from '../store';

export const fetchIngredients = createAsyncThunk<TIngredient[]>(
  'ingredients/fetchIngredients',
  async () => getIngredientsApi()
);

type TIngredientsState = {
  ingredients: TIngredient[];
  isIngredientsLoading: boolean;
  error: string | null;
};

const initialState: TIngredientsState = {
  ingredients: [],
  isIngredientsLoading: false,
  error: null
};

const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state) => {
        state.isIngredientsLoading = true;
        state.error = null;
      })
      .addCase(fetchIngredients.fulfilled, (state, action) => {
        state.isIngredientsLoading = false;
        state.ingredients = action.payload;
      })
      .addCase(fetchIngredients.rejected, (state, action) => {
        state.isIngredientsLoading = false;
        state.error = action.error.message || 'Ошибка загрузки ингредиентов';
      });
  }
});

export const ingredientsReducer = ingredientsSlice.reducer;

export const selectIngredients = (state: RootState) =>
  state.ingredients.ingredients;

export const selectBuns = (state: RootState) =>
  state.ingredients.ingredients.filter(
    (ingredient) => ingredient.type === 'bun'
  );

export const selectMains = (state: RootState) =>
  state.ingredients.ingredients.filter(
    (ingredient) => ingredient.type === 'main'
  );

export const selectSauces = (state: RootState) =>
  state.ingredients.ingredients.filter(
    (ingredient) => ingredient.type === 'sauce'
  );

export const selectIngredientById = (id?: string) => (state: RootState) =>
  state.ingredients.ingredients.find((ingredient) => ingredient._id === id);
