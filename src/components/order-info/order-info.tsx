import { FC, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

import { Preloader } from '../ui/preloader';
import { OrderInfoUI } from '../ui/order-info';
import { TIngredient } from '@utils-types';

import { useDispatch, useSelector } from '../../services/store';
import { selectIngredients } from '../../services/slices/ingredientsSlice';
import {
  fetchOrderByNumber,
  selectCurrentOrderLoading,
  selectOrderByNumber
} from '../../services/slices/feedSlice';
import { selectProfileOrderByNumber } from '../../services/slices/profileOrdersSlice';

export const OrderInfo: FC = () => {
  const dispatch = useDispatch();
  const { number } = useParams();

  const orderNumber = Number(number);
  const isOrderNumberValid =
    Boolean(number) && Number.isFinite(orderNumber) && orderNumber > 0;

  /*
   * Все хуки вызываются до условных return.
   * При некорректном параметре в селекторы передаётся undefined.
   */
  const ingredients = useSelector(selectIngredients);

  const feedOrderData = useSelector(
    selectOrderByNumber(isOrderNumberValid ? orderNumber : undefined)
  );

  const profileOrderData = useSelector(
    selectProfileOrderByNumber(isOrderNumberValid ? orderNumber : undefined)
  );

  const isCurrentOrderLoading = useSelector(selectCurrentOrderLoading);

  const orderData = feedOrderData || profileOrderData;

  useEffect(() => {
    if (isOrderNumberValid && !orderData) {
      dispatch(fetchOrderByNumber(orderNumber));
    }
  }, [dispatch, isOrderNumberValid, orderData, orderNumber]);

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) {
      return null;
    }

    type TIngredientWithCount = TIngredient & {
      count: number;
    };

    type TIngredientsWithCount = {
      [key: string]: TIngredientWithCount;
    };

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, ingredientId) => {
        const existingIngredient = acc[ingredientId];

        if (existingIngredient) {
          existingIngredient.count += 1;
          return acc;
        }

        const ingredient = ingredients.find(
          (item) => item._id === ingredientId
        );

        if (ingredient) {
          acc[ingredientId] = {
            ...ingredient,
            count: 1
          };
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (sum, ingredient) => sum + ingredient.price * ingredient.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date: new Date(orderData.createdAt),
      total
    };
  }, [orderData, ingredients]);

  /*
   * Условные возвраты находятся только после всех хуков.
   */
  if (!isOrderNumberValid) {
    return (
      <p className='text text_type_main-medium pt-30 pl-10'>Заказ не найден</p>
    );
  }

  if (isCurrentOrderLoading || !orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
