import { createContext, useContext } from 'react';

export const CartFlightContext = createContext(null);

export function useCartFlight() {
  return useContext(CartFlightContext);
}
