import { createContext, useContext } from 'react';

export const ProductViewerContext = createContext({
  activeProductId: null,
  openViewer: () => {},
  closeViewer: () => {},
});

export function useProductViewer() {
  return useContext(ProductViewerContext);
}
