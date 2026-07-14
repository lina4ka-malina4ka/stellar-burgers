import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { forgotPasswordApi, resetPasswordApi } from '@api';
import type { RootState } from '../store';

type TPasswordState = {
  isLoading: boolean;
  error: string | null;
};

const initialState: TPasswordState = {
  isLoading: false,
  error: null
};

export const forgotPassword = createAsyncThunk(
  'password/forgotPassword',
  async (email: string) => forgotPasswordApi({ email })
);

export const resetPassword = createAsyncThunk(
  'password/resetPassword',
  async (data: { password: string; token: string }) => resetPasswordApi(data)
);

const passwordSlice = createSlice({
  name: 'password',
  initialState,
  reducers: {
    clearPasswordError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(forgotPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(forgotPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(forgotPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Ошибка восстановления пароля';
      })

      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Ошибка сохранения нового пароля';
      });
  }
});

export const { clearPasswordError } = passwordSlice.actions;

export const passwordReducer = passwordSlice.reducer;

export const selectPasswordError = (state: RootState) => state.password.error;
export const selectPasswordLoading = (state: RootState) =>
  state.password.isLoading;
