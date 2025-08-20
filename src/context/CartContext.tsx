import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from "react";
import { CartItem, Product } from "../types/Product";

// Acciones del carrito
type CartAction =
  | {
      type: "ADD_ITEM";
      payload: {
        product: Product;
        quantity: number;
        selectedColor?: string;
        selectedSize?: string;
      };
    }
  | { type: "REMOVE_ITEM"; payload: { id: number } }
  | { type: "UPDATE_QUANTITY"; payload: { id: number; quantity: number } }
  | { type: "CLEAR_CART" }
  | { type: "LOAD_CART"; payload: CartItem[] };

// Estado del carrito
interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

// Context
interface CartContextType extends CartState {
  addItem: (
    product: Product,
    quantity: number,
    selectedColor?: string,
    selectedSize?: string
  ) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  isInCart: (productId: number) => boolean;
  getCartItemQuantity: (productId: number) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Helper function para calcular el mejor precio según cantidad
const calculateBestPrice = (product: Product, quantity: number): number => {
  if (!product.priceBreaks || product.priceBreaks.length === 0) {
    return product.basePrice;
  }

  // Encontrar todos los priceBreaks aplicables
  const applicableBreaks = product.priceBreaks.filter(
    (pb) => quantity >= pb.minQty
  );

  if (applicableBreaks.length === 0) {
    return product.basePrice;
  }

  // Encontrar el precio más bajo (mejor descuento)
  const bestBreak = applicableBreaks.reduce((prev, current) =>
    current.price < prev.price ? current : prev
  );

  return bestBreak.price;
};

// Helper function para crear CartItem
const createCartItem = (
  product: Product,
  quantity: number,
  selectedColor?: string,
  selectedSize?: string
): CartItem => {
  const unitPrice = calculateBestPrice(product, quantity);
  return {
    ...product,
    quantity,
    selectedColor,
    selectedSize,
    unitPrice,
    totalPrice: unitPrice * quantity,
  };
};

// Reducer del carrito
const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "ADD_ITEM": {
      const { product, quantity, selectedColor, selectedSize } = action.payload;

      // Buscar si el producto ya existe en el carrito con las mismas opciones
      const existingItemIndex = state.items.findIndex(
        (item) =>
          item.id === product.id &&
          item.selectedColor === selectedColor &&
          item.selectedSize === selectedSize
      );

      let newItems: CartItem[];

      if (existingItemIndex >= 0) {
        // Actualizar cantidad del item existente
        const existingItem = state.items[existingItemIndex];
        const newQuantity = existingItem.quantity + quantity;
        const updatedItem = createCartItem(
          product,
          newQuantity,
          selectedColor,
          selectedSize
        );

        newItems = [...state.items];
        newItems[existingItemIndex] = updatedItem;
      } else {
        // Agregar nuevo item
        const newItem = createCartItem(
          product,
          quantity,
          selectedColor,
          selectedSize
        );
        newItems = [...state.items, newItem];
      }

      return {
        items: newItems,
        totalItems: newItems.reduce((sum, item) => sum + item.quantity, 0),
        totalPrice: newItems.reduce((sum, item) => sum + item.totalPrice, 0),
      };
    }

    case "REMOVE_ITEM": {
      const newItems = state.items.filter(
        (item) => item.id !== action.payload.id
      );
      return {
        items: newItems,
        totalItems: newItems.reduce((sum, item) => sum + item.quantity, 0),
        totalPrice: newItems.reduce((sum, item) => sum + item.totalPrice, 0),
      };
    }

    case "UPDATE_QUANTITY": {
      const { id, quantity } = action.payload;

      if (quantity <= 0) {
        // Si la cantidad es 0 o negativa, remover el item
        return cartReducer(state, { type: "REMOVE_ITEM", payload: { id } });
      }

      const newItems = state.items.map((item) => {
        if (item.id === id) {
          // Recalcular precios con la nueva cantidad
          const unitPrice = calculateBestPrice(item, quantity);
          return {
            ...item,
            quantity,
            unitPrice,
            totalPrice: unitPrice * quantity,
          };
        }
        return item;
      });

      return {
        items: newItems,
        totalItems: newItems.reduce((sum, item) => sum + item.quantity, 0),
        totalPrice: newItems.reduce((sum, item) => sum + item.totalPrice, 0),
      };
    }

    case "CLEAR_CART":
      return {
        items: [],
        totalItems: 0,
        totalPrice: 0,
      };

    case "LOAD_CART":
      const loadedItems = action.payload;
      return {
        items: loadedItems,
        totalItems: loadedItems.reduce((sum, item) => sum + item.quantity, 0),
        totalPrice: loadedItems.reduce((sum, item) => sum + item.totalPrice, 0),
      };

    default:
      return state;
  }
};

// Provider del carrito
export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    totalItems: 0,
    totalPrice: 0,
  });

  // Cargar carrito desde localStorage al iniciar
  useEffect(() => {
    const savedCart = localStorage.getItem("swag_cart");
    if (savedCart) {
      try {
        const cartItems = JSON.parse(savedCart);
        dispatch({ type: "LOAD_CART", payload: cartItems });
      } catch (error) {
        console.error("Error loading cart from localStorage:", error);
        localStorage.removeItem("swag_cart");
      }
    }
  }, []);

  // Guardar carrito en localStorage cada vez que cambie
  useEffect(() => {
    localStorage.setItem("swag_cart", JSON.stringify(state.items));
  }, [state.items]);

  // Funciones del carrito
  const addItem = (
    product: Product,
    quantity: number,
    selectedColor?: string,
    selectedSize?: string
  ) => {
    dispatch({
      type: "ADD_ITEM",
      payload: { product, quantity, selectedColor, selectedSize },
    });
  };

  const removeItem = (id: number) => {
    dispatch({ type: "REMOVE_ITEM", payload: { id } });
  };

  const updateQuantity = (id: number, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { id, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" });
  };

  const isInCart = (productId: number) => {
    return state.items.some((item) => item.id === productId);
  };

  const getCartItemQuantity = (productId: number) => {
    const item = state.items.find((item) => item.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <CartContext.Provider
      value={{
        ...state,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isInCart,
        getCartItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Hook personalizado para usar el carrito
export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
