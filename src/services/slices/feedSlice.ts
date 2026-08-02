import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getFeedsApi, getOrderByNumberApi } from '@api';
import type { TOrder, TOrdersData } from '@utils-types';
import type { RootState } from '../store';

type TFeedState = {
  orders: TOrder[];
  total: number;
  totalToday: number;
  isFeedLoading: boolean;
  error: string | null;

  currentOrder: TOrder | null;
  isCurrentOrderLoading: boolean;
};

const initialState: TFeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isFeedLoading: false,
  error: null,

  currentOrder: null,
  isCurrentOrderLoading: false
};

export const fetchFeed = createAsyncThunk<TOrdersData>(
  'feed/fetchFeed',
  async () => getFeedsApi()
);

export const fetchOrderByNumber = createAsyncThunk<TOrder, number>(
  'feed/fetchOrderByNumber',
  async (number) => {
    const data = await getOrderByNumberApi(number);

    if (data.success && data.orders.length) {
      return data.orders[0];
    }

    throw new Error('Заказ не найден');
  }
);

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeed.pending, (state) => {
        state.isFeedLoading = true;
        state.error = null;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.isFeedLoading = false;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.isFeedLoading = false;
        state.error = action.error.message || 'Ошибка загрузки заказов';
      })

      .addCase(fetchOrderByNumber.pending, (state) => {
        state.isCurrentOrderLoading = true;
        state.error = null;
      })
      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        state.isCurrentOrderLoading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderByNumber.rejected, (state, action) => {
        state.isCurrentOrderLoading = false;
        state.error = action.error.message || 'Ошибка загрузки заказа';
      });
  }
});

export const { clearCurrentOrder } = feedSlice.actions;

export const feedReducer = feedSlice.reducer;

export const selectFeedOrders = (state: RootState) => state.feed.orders;

export const selectFeedData = (state: RootState) => ({
  orders: state.feed.orders,
  total: state.feed.total,
  totalToday: state.feed.totalToday
});

export const selectFeedLoading = (state: RootState) => state.feed.isFeedLoading;

export const selectCurrentOrderLoading = (state: RootState) =>
  state.feed.isCurrentOrderLoading;

export const selectCurrentOrder = (state: RootState) => state.feed.currentOrder;

export const selectOrderByNumber = (number?: number) => (state: RootState) =>
  state.feed.orders.find((order) => order.number === number) ||
  state.feed.currentOrder;
