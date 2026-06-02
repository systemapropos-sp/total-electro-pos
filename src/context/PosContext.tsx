import React, { createContext, useContext, useState, useCallback } from "react";

export interface CartItem { id: number; name: string; sku: string; price: number; quantity: number; costPrice: number; }
export interface ActiveCustomer { id: number; name: string; email: string | null; phone: string | null; loyaltyPoints: number; }
export type PaymentMethod = "cash" | "card" | "digital";
export type DiscountType = "percent" | "fixed";

interface PosState {
  cart: CartItem[]; activeCustomer: ActiveCustomer | null; activePaymentMethod: PaymentMethod; cashReceived: number;
  discount: { type: DiscountType; value: number } | null;
  showPaymentModal: boolean; showDiscountModal: boolean; showReceiptModal: boolean; showCustomerModal: boolean;
  lastOrderId: number | null; lastOrderNumber: string; businessId: number; userId: number; taxRate: number;
}
interface PosActions {
  addToCart: (product: { id: number; name: string; sku: string; salePrice: string; costPrice?: string }) => void;
  removeFromCart: (productId: number) => void; updateQuantity: (productId: number, delta: number) => void; clearCart: () => void;
  setActiveCustomer: (customer: ActiveCustomer | null) => void; setActivePaymentMethod: (method: PaymentMethod) => void;
  setCashReceived: (amount: number) => void; setDiscount: (discount: { type: DiscountType; value: number } | null) => void;
  setShowPaymentModal: (show: boolean) => void; setShowDiscountModal: (show: boolean) => void;
  setShowReceiptModal: (show: boolean) => void; setShowCustomerModal: (show: boolean) => void;
  setLastOrder: (orderId: number, orderNumber: string) => void;
}
type PosContextType = PosState & PosActions;
const PosContext = createContext<PosContextType | null>(null);

export function PosProvider({ children, businessId = 1, userId = 3, taxRate = 18 }: { children: React.ReactNode; businessId?: number; userId?: number; taxRate?: number }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCustomer, setActiveCustomer] = useState<ActiveCustomer | null>(null);
  const [activePaymentMethod, setActivePaymentMethod] = useState<PaymentMethod>("cash");
  const [cashReceived, setCashReceived] = useState(0);
  const [discount, setDiscount] = useState<{ type: DiscountType; value: number } | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);
  const [lastOrderNumber, setLastOrderNumber] = useState("");

  const addToCart = useCallback((product: { id: number; name: string; sku: string; salePrice: string; costPrice?: string }) => {
    setCart(prev => { const existing = prev.find(i => i.id === product.id); if (existing) return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i); return [...prev, { id: product.id, name: product.name, sku: product.sku, price: parseFloat(product.salePrice), quantity: 1, costPrice: parseFloat(product.costPrice || "0") }]; });
  }, []);
  const removeFromCart = useCallback((id: number) => setCart(p => p.filter(i => i.id !== id)), []);
  const updateQuantity = useCallback((id: number, d: number) => setCart(p => p.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + d) } : i)), []);
  const clearCart = useCallback(() => { setCart([]); setActiveCustomer(null); setDiscount(null); setCashReceived(0); }, []);
  const setLastOrder = useCallback((id: number, num: string) => { setLastOrderId(id); setLastOrderNumber(num); }, []);

  return (
    <PosContext.Provider value={{ cart, activeCustomer, activePaymentMethod, cashReceived, discount, showPaymentModal, showDiscountModal, showReceiptModal, showCustomerModal, lastOrderId, lastOrderNumber, businessId, userId, taxRate, addToCart, removeFromCart, updateQuantity, clearCart, setActiveCustomer, setActivePaymentMethod, setCashReceived, setDiscount, setShowPaymentModal, setShowDiscountModal, setShowReceiptModal, setShowCustomerModal, setLastOrder }}>
      {children}
    </PosContext.Provider>
  );
}

export function usePos() { const ctx = useContext(PosContext); if (!ctx) throw new Error("usePos must be used within PosProvider"); return ctx; }
export function useCartTotals() {
  const { cart, discount, taxRate } = usePos();
  const subtotal = cart.reduce((a, i) => a + i.price * i.quantity, 0);
  const discountAmount = discount ? (discount.type === "percent" ? subtotal * (discount.value / 100) : discount.value) : 0;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * (taxRate / 100);
  const total = taxableAmount + taxAmount;
  const itemCount = cart.reduce((a, i) => a + i.quantity, 0);
  return { subtotal, discountAmount, taxAmount, total, itemCount, taxableAmount };
}
