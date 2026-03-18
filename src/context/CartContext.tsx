import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { CartItem, Product } from '@/types';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { toast } from '@/hooks/use-toast';

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: { product: Product; variantId?: string } }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: CartItem[] };

// Unique cart key: for variant products use composite id "productId__variantId"
const getCartKey = (product: Product, variantId?: string): string => {
  return product.id; // product.id already has __variantId appended if variant
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product } = action.payload;
      const cartKey = product.id;
      const existingItem = state.items.find(item => item.product.id === cartKey);

      if (existingItem) {
        const updatedItems = state.items.map(item =>
          item.product.id === cartKey
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        return calculateTotals({ ...state, items: updatedItems });
      }

      const newItems = [...state.items, { product, quantity: 1, variantId: action.payload.variantId }];
      return calculateTotals({ ...state, items: newItems });
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(item => item.product.id !== action.payload);
      return calculateTotals({ ...state, items: newItems });
    }

    case 'UPDATE_QUANTITY': {
      if (action.payload.quantity <= 0) {
        const newItems = state.items.filter(item => item.product.id !== action.payload.id);
        return calculateTotals({ ...state, items: newItems });
      }
      const updatedItems = state.items.map(item =>
        item.product.id === action.payload.id
          ? { ...item, quantity: action.payload.quantity }
          : item
      );
      return calculateTotals({ ...state, items: updatedItems });
    }

    case 'CLEAR_CART':
      return { items: [], total: 0, itemCount: 0 };

    case 'LOAD_CART':
      return calculateTotals({ ...state, items: action.payload });

    default:
      return state;
  }
};

const calculateTotals = (state: Omit<CartState, 'total' | 'itemCount'>): CartState => {
  const validItems = state.items.filter(item => item?.product?.id && typeof item?.product?.price === 'number');
  const total = validItems.reduce((sum, item) => sum + ((item.product.price || 0) * (item.quantity || 0)), 0);
  const itemCount = validItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  return { ...state, items: validItems, total, itemCount };
};

interface CartContextType {
  state: CartState;
  items: CartItem[];
  total: number;
  itemCount: number;
  addItem: (product: Product) => boolean;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getOutOfStockItems: () => CartItem[];
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [savedCart, setSavedCart] = useLocalStorage<CartItem[]>('zania-cart', []);
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    total: 0,
    itemCount: 0,
  });

  useEffect(() => {
    if (savedCart.length > 0) {
      dispatch({ type: 'LOAD_CART', payload: savedCart });
    }
  }, []);

  useEffect(() => {
    if (state.items.length > 0 || savedCart.length > 0) {
      setSavedCart(state.items);
    }
  }, [state.items]);

  const addItem = (product: Product): boolean => {
    if (!product.inStock) {
      toast({
        title: "Out of Stock",
        description: `${product.name} is currently out of stock.`,
        variant: "destructive",
      });
      return false;
    }
    // Extract variantId from composite id if present
    const variantId = product.id.includes('__') ? product.id.split('__')[1] : undefined;
    dispatch({ type: 'ADD_ITEM', payload: { product, variantId } });
    return true;
  };

  const removeItem = (productId: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: productId });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id: productId, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const getOutOfStockItems = (): CartItem[] => {
    return state.items.filter(item => !item.product.inStock);
  };

  return (
    <CartContext.Provider value={{
      state,
      items: state.items,
      total: state.total,
      itemCount: state.itemCount,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      getOutOfStockItems
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
