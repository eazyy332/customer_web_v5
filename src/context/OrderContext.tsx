import React, { createContext, useContext, useReducer } from 'react';

// Define types
interface OrderItem {
  itemId: string;
  quantity: number;
  productId: string;
  productName: string;
  unitPrice: number;
  categoryId?: string;
  categoryName?: string;
  serviceName?: string;
}

interface ServiceOrder {
  serviceId: string;
  items: OrderItem[];
  subtotal: number;
  bagSize?: string; // For Easy Bag service
  washType?: 'mixed' | 'separate'; // For Easy Bag service
}

interface OrderState {
  currentStep: number;
  completedSteps: number[];
  selectedServices: string[];
  serviceOrders: ServiceOrder[];
  totalPrice: number;
  customQuotePhotoUrl?: string;
  customQuoteDescription?: string;
}

// Define action types
type OrderAction =
  | { type: 'SET_CURRENT_STEP'; payload: number }
  | { type: 'COMPLETE_STEP'; payload: number }
  | { type: 'ADD_SERVICE'; payload: string }
  | { type: 'REMOVE_SERVICE'; payload: string }
  | { type: 'SET_SERVICE_ITEMS'; payload: { serviceId: string; items: OrderItem[] } }
  | { type: 'UPDATE_SERVICE_SUBTOTAL'; payload: { serviceId: string; subtotal: number } }
  | { type: 'SET_SERVICE_BAG_SIZE'; payload: { serviceId: string; bagSize: string } }
  | { type: 'SET_SERVICE_WASH_TYPE'; payload: { serviceId: string; washType: 'mixed' | 'separate' } }
  | { type: 'SET_CUSTOM_QUOTE_DETAILS'; payload: { photoUrl: string; description: string } }
  | { type: 'RESET_ORDER' };

// Create context
interface OrderContextType {
  state: OrderState;
  dispatch: React.Dispatch<OrderAction>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

// Initial state
const initialState: OrderState = {
  currentStep: 1,
  completedSteps: [],
  selectedServices: [],
  serviceOrders: [],
  totalPrice: 0
};

// Reducer function
const orderReducer = (state: OrderState, action: OrderAction): OrderState => {
  switch (action.type) {
    case 'SET_CURRENT_STEP':
      return {
        ...state,
        currentStep: action.payload
      };
    
    case 'COMPLETE_STEP':
      return {
        ...state,
        completedSteps: [...state.completedSteps, action.payload]
      };
    
    case 'ADD_SERVICE':
      // Only add if not already in the array
      if (state.selectedServices.includes(action.payload)) {
        return state;
      }
      
      // Add service to selectedServices
      const newSelectedServices = [...state.selectedServices, action.payload];
      
      // Create a service order if it doesn't exist
      let newServiceOrders = [...state.serviceOrders];
      if (!newServiceOrders.some(order => order.serviceId === action.payload)) {
        newServiceOrders.push({
          serviceId: action.payload,
          items: [],
          subtotal: 0
        });
      }
      
      return {
        ...state,
        selectedServices: newSelectedServices,
        serviceOrders: newServiceOrders
      };
    
    case 'REMOVE_SERVICE':
      // Remove service from selectedServices
      const filteredServices = state.selectedServices.filter(id => id !== action.payload);
      
      // Remove service order
      const filteredOrders = state.serviceOrders.filter(order => order.serviceId !== action.payload);
      
      // Recalculate total price
      const newTotalPrice = filteredOrders.reduce((sum, order) => sum + order.subtotal, 0);
      
      return {
        ...state,
        selectedServices: filteredServices,
        serviceOrders: filteredOrders,
        totalPrice: newTotalPrice
      };
    
    case 'SET_SERVICE_ITEMS':
      // Update items for a specific service
      const updatedOrders = state.serviceOrders.map(order => {
        if (order.serviceId === action.payload.serviceId) {
          return {
            ...order,
            items: action.payload.items
          };
        }
        return order;
      });
      
      return {
        ...state,
        serviceOrders: updatedOrders
      };
    
    case 'UPDATE_SERVICE_SUBTOTAL':
      // Update subtotal for a specific service
      const ordersWithUpdatedSubtotal = state.serviceOrders.map(order => {
        if (order.serviceId === action.payload.serviceId) {
          return {
            ...order,
            subtotal: action.payload.subtotal
          };
        }
        return order;
      });
      
      // Recalculate total price
      const totalPrice = ordersWithUpdatedSubtotal.reduce((sum, order) => sum + order.subtotal, 0);
      
      return {
        ...state,
        serviceOrders: ordersWithUpdatedSubtotal,
        totalPrice
      };
    
    case 'SET_SERVICE_BAG_SIZE':
      // Update bag size for a specific service (Easy Bag)
      const ordersWithBagSize = state.serviceOrders.map(order => {
        if (order.serviceId === action.payload.serviceId) {
          return {
            ...order,
            bagSize: action.payload.bagSize
          };
        }
        return order;
      });
      
      return {
        ...state,
        serviceOrders: ordersWithBagSize
      };
    
    case 'SET_SERVICE_WASH_TYPE':
      // Update wash type for a specific service (Easy Bag)
      const ordersWithWashType = state.serviceOrders.map(order => {
        if (order.serviceId === action.payload.serviceId) {
          return {
            ...order,
            washType: action.payload.washType
          };
        }
        return order;
      });
      
      return {
        ...state,
        serviceOrders: ordersWithWashType
      };
    
    case 'SET_CUSTOM_QUOTE_DETAILS':
      return {
        ...state,
        customQuotePhotoUrl: action.payload.photoUrl,
        customQuoteDescription: action.payload.description
      };
    
    case 'RESET_ORDER':
      return initialState;
    
    default:
      return state;
  }
};

// Provider component
export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(orderReducer, initialState);
  
  return (
    <OrderContext.Provider value={{ state, dispatch }}>
      {children}
    </OrderContext.Provider>
  );
};

// Hook for using the context
export const useOrder = () => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};