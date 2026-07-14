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

  const orderNumber = number ? Number(number) : undefined;
  if (!orderNumber || Number.isNaN(orderNumber)) {
    return (
      <p className='text text_type_main-medium pt-30 pl-10'>Заказ не найден</p>
    );
  }

  const ingredients = useSelector(selectIngredients);
  const feedOrderData = useSelector(selectOrderByNumber(orderNumber));
  const profileOrderData = useSelector(selectProfileOrderByNumber(orderNumber));

  const orderData = feedOrderData || profileOrderData;
  const isCurrentOrderLoading = useSelector(selectCurrentOrderLoading);

  useEffect(() => {
    if (orderNumber && !orderData) {
      dispatch(fetchOrderByNumber(orderNumber));
    }
  }, [dispatch, orderNumber, orderData]);

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = {
      [key: string]: TIngredient & { count: number };
    };

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);

          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total
    };
  }, [orderData, ingredients]);

  if (isCurrentOrderLoading || !orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
