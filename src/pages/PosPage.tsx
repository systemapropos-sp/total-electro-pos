import { useState, useEffect } from "react";
import { trpc } from "@/providers/trpc";
import { usePos, useCartTotals } from "@/context/PosContext";
import { getProductImage } from "@/lib/productImages";
import PaymentModal from "@/components/PaymentModal";
import DiscountModal from "@/components/DiscountModal";
import ReceiptModal from "@/components/ReceiptModal";
import CustomerSearch from "@/components/CustomerSearch";
import { Search, ScanBarcode, Star, Clock, Tag, Minus, Plus, Trash2, TagIcon, Banknote, CreditCard, Wallet } from "lucide-react";

export default function PosPage() {
  const pos = usePos();
  const { subtotal, discountAmount, taxAmount, total, itemCount } = useCartTotals();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | undefined>(undefined);
  const [showFavorites, setShowFavorites] = useState(false);
  const { data: categories } = trpc.category.list.useQuery({ businessId: 1 });
  const { data: products } = trpc.product.list.useQuery({ businessId: 1, categoryId: activeCategory, search: search || undefined });
  const { data: favData } = trpc.product.getFavorites.useQuery({ businessId: 1, userId: pos.userId }, { enabled: showFavorites });
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "f") { e.preventDefault(); document.getElementById("product-search")?.focus(); }
      if (e.key === "Escape") { pos.setShowPaymentModal(false); pos.setShowDiscountModal(false); pos.setShowReceiptModal(false); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [pos]);
  const displayProducts = showFavorites && favData ? favData.map(f => f.product).filter(Boolean) : products || [];
  return (
    <div className="flex h-[calc(100vh-52px)] bg-[#F8F6F3]">
      <div className="w-[320px] bg-white border-r border-[#E8E4E0] flex flex-col">
        <div className="p-4 border-b border-[#F5F3F0]">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-[#9B9590] mb-2 block">Cliente</label>
          <CustomerSearch onSelect={(c) => pos.setActiveCustomer({ id: c.id, name: c.name, email: c.email, phone: c.phone, loyaltyPoints: c.loyaltyPoints ?? 0 })} />
          {pos.activeCustomer && (
            <div className="mt-2 p-3 bg-[#F8F6F3] rounded-xl border border-[#E8E4E0]">
              <div className="flex items-center">
                <div className="w-9 h-9 rounded-full bg-[#E87040] flex items-center justify-center"><span className="text-xs font-semibold text-white">{pos.activeCustomer.name.split(" ").map(n => n[0]).join("").slice(0,2)}</span></div>
                <div className="ml-2.5 flex-1 min-w-0"><p className="text-sm font-semibold text-[#1A1A1A] truncate">{pos.activeCustomer.name}</p><p className="text-[11px] text-[#9B9590]">{pos.activeCustomer.email}</p></div>
                <button onClick={() => pos.setActiveCustomer(null)} className="text-[11px] text-[#E87040] font-medium hover:underline">Cambiar</button>
              </div>
            </div>
          )}
        </div>
        <div className="flex-1 flex flex-col min-h-0">
          <div className="p-4 pb-2"><label className="text-[11px] font-semibold uppercase tracking-wider text-[#9B9590]">Orden Actual</label></div>
          <div className="flex-1 overflow-y-auto px-4">
            {pos.cart.length === 0 ? (
              <div className="border-2 border-dashed border-[#D5CFC9] rounded-xl h-40 flex flex-col items-center justify-center">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#D5CFC9" strokeWidth="1.5"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                <p className="text-[13px] text-[#9B9590] mt-2">Selecciona productos para comenzar</p>
              </div>
            ) : (
              <div className="space-y-0">
                {pos.cart.map(item => (
                  <div key={item.id} className="py-2 border-b border-[#F5F3F0] last:border-0">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0"><p className="text-[13px] font-medium text-[#1A1A1A] truncate">{item.name}</p><p className="text-[11px] text-[#9B9590]">{item.sku}</p></div>
                      <div className="flex items-center gap-1 ml-2">
                        <button onClick={() => pos.updateQuantity(item.id, -1)} className="w-6 h-6 border border-[#E8E4E0] rounded-md flex items-center justify-center hover:bg-[#F5F3F0]"><Minus className="w-3 h-3" /></button>
                        <span className="w-6 text-center text-[13px] font-semibold">{item.quantity}</span>
                        <button onClick={() => pos.updateQuantity(item.id, 1)} className="w-6 h-6 border border-[#E8E4E0] rounded-md flex items-center justify-center hover:bg-[#F5F3F0]"><Plus className="w-3 h-3" /></button>
                      </div>
                      <span className="text-[13px] font-medium text-[#1A1A1A] ml-3 tabular-nums w-20 text-right">RD${(item.price * item.quantity).toLocaleString()}</span>
                      <button onClick={() => pos.removeFromCart(item.id)} className="ml-2 p-1 text-[#9B9590] hover:text-[#E53935]"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="p-4 border-t-2 border-[#F5F3F0] bg-white">
            <div className="flex justify-between text-[13px] mb-1"><span className="text-[#6B6560]">Subtotal</span><span className="font-medium tabular-nums">RD${subtotal.toLocaleString()}</span></div>
            {discountAmount > 0 && <div className="flex justify-between text-[13px] mb-1"><span className="text-[#4CAF50]">Descuento {pos.discount?.type === "percent" ? `(${pos.discount.value}%)` : ""}</span><span className="font-medium text-[#4CAF50] tabular-nums">-RD${discountAmount.toLocaleString()}</span></div>}
            <div className="flex justify-between text-[13px] mb-2"><span className="text-[#6B6560]">ITBIS ({pos.taxRate}%)</span><span className="font-medium tabular-nums">RD${taxAmount.toLocaleString()}</span></div>
            <div className="border-t border-dashed border-[#D5CFC9] pt-2 flex justify-between items-center"><span className="text-sm font-bold text-[#1A1A1A]">TOTAL</span><span className="text-2xl font-bold text-[#1A1A1A] tabular-nums">RD${total.toLocaleString()}</span></div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col p-5 overflow-hidden">
        <div className="relative mb-4">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#9B9590]" />
          <input id="product-search" type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar productos por nombre o SKU..." className="w-full h-11 bg-[#F5F3F0] border border-[#E8E4E0] rounded-xl pl-11 pr-11 text-sm outline-none focus:border-[#E87040]" />
          <ScanBarcode className="absolute right-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#9B9590]" />
        </div>
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          <button onClick={() => { setActiveCategory(undefined); setShowFavorites(false); }} className={`px-4 py-2 rounded-xl text-[13px] font-medium whitespace-nowrap transition-all ${!activeCategory && !showFavorites ? "bg-[#FFF5F0] border border-[#E87040] text-[#E87040]" : "border border-transparent text-[#9B9590]"}`}>Todos <span className="ml-1.5 bg-[#F5F3F0] text-[#6B6560] text-[11px] font-semibold px-1.5 py-0.5 rounded-md">{products?.length || 0}</span></button>
          {categories?.map(cat => <button key={cat.id} onClick={() => { setActiveCategory(cat.id); setShowFavorites(false); }} className={`px-4 py-2 rounded-xl text-[13px] font-medium whitespace-nowrap transition-all ${activeCategory === cat.id ? "bg-[#FFF5F0] border border-[#E87040] text-[#E87040]" : "border border-transparent text-[#9B9590]"}`}>{cat.name}</button>)}
        </div>
        <div className="flex gap-2 mb-4">
          <button onClick={() => setShowFavorites(!showFavorites)} className={`flex items-center gap-1.5 px-3.5 py-2 border rounded-lg text-xs font-medium ${showFavorites ? "border-[#F5A623] bg-[#FFF8E1]" : "border-[#E8E4E0]"}`}><Star className="w-4 h-4 text-[#F5A623]" />Favoritos</button>
          <button className="flex items-center gap-1.5 px-3.5 py-2 border border-[#E8E4E0] rounded-lg text-xs font-medium text-[#6B6560] hover:bg-[#F8F6F3]"><Clock className="w-4 h-4" />Recientes</button>
          <button className="flex items-center gap-1.5 px-3.5 py-2 border border-[#E8E4E0] rounded-lg text-xs font-medium text-[#E53935] hover:bg-[#FFF0F0]"><Tag className="w-4 h-4" />En Oferta</button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
            {displayProducts.map(product => {
              const inCart = pos.cart.find(c => c.id === product.id);
              const imgUrl = getProductImage(product.sku);
              return (
                <button key={product.id} onClick={() => pos.addToCart({ id: product.id, name: product.name, sku: product.sku, salePrice: product.salePrice, costPrice: product.costPrice })} className="bg-white border border-[#E8E4E0] rounded-xl p-3 text-left hover:border-[#E87040] hover:shadow-md transition-all relative overflow-hidden">
                  <div className="h-24 bg-[#F8F6F3] rounded-lg flex items-center justify-center mb-2 overflow-hidden">
                    {imgUrl ? <img src={imgUrl} alt={product.name} className="w-full h-full object-contain p-1" /> : <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D5CFC9" strokeWidth="1.5"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>}
                  </div>
                  <p className="text-xs font-medium text-[#1A1A1A] line-clamp-2">{product.name}</p>
                  <p className="text-[13px] font-semibold text-[#1A1A1A] mt-1">RD${parseFloat(product.salePrice).toLocaleString()}</p>
                  <p className="text-[10px] text-[#9B9590]">{product.sku}</p>
                  {inCart && <div className="absolute top-2 right-2 w-6 h-6 bg-[#E87040] rounded-full flex items-center justify-center"><span className="text-[10px] font-bold text-white">{inCart.quantity}</span></div>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="w-[360px] bg-[#F5F3F0] border-l border-[#E8E4E0] p-5 flex flex-col">
        <div className="text-center mb-5"><p className="text-[32px] font-bold text-[#1A1A1A] tabular-nums">RD${total.toLocaleString()}</p><p className="text-xs text-[#9B9590] mt-1">{itemCount} articulos</p></div>
        <div className="bg-white rounded-xl p-1 flex mb-4">
          {(["cash","card","digital"] as const).map(method => <button key={method} onClick={() => pos.setActivePaymentMethod(method)} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[13px] font-medium transition-all ${pos.activePaymentMethod === method ? "bg-[#E87040] text-white" : "text-[#6B6560]"}`}>{method === "cash" && <Banknote className="w-4 h-4" />}{method === "card" && <CreditCard className="w-4 h-4" />}{method === "digital" && <Wallet className="w-4 h-4" />}{method === "cash" ? "Efectivo" : method === "card" ? "Tarjeta" : "Digital"}</button>)}
        </div>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {["7","8","9","4","5","6","1","2","3",".","0","00"].map(key => <button key={key} onClick={() => { if (pos.activePaymentMethod === "cash") { const cur = pos.cashReceived.toString().replace(/[^0-9]/g,""); pos.setCashReceived(parseFloat(cur + key) || 0); } }} className="h-14 bg-white border border-[#E8E4E0] rounded-xl flex items-center justify-center shadow-[0_2px_0_#D5CFC9]"><span className="text-[22px] font-semibold text-[#1A1A1A]">{key}</span></button>)}
        </div>
        {pos.activePaymentMethod === "cash" && pos.cashReceived > 0 && (
          <div className="mb-3 p-3 bg-white rounded-xl border border-[#E8E4E0]">
            <div className="flex justify-between text-sm mb-1"><span className="text-[#6B6560]">Recibido:</span><span className="font-semibold">RD${pos.cashReceived.toLocaleString()}</span></div>
            {pos.cashReceived >= total && total > 0 && <div className="flex justify-between text-sm"><span className="text-[#4CAF50]">Cambio:</span><span className="font-semibold text-[#4CAF50]">RD${(pos.cashReceived - total).toLocaleString()}</span></div>}
          </div>
        )}
        {pos.activePaymentMethod === "cash" && <div className="grid grid-cols-4 gap-2 mb-4">{["100","500","1000","Exacto"].map(a => <button key={a} onClick={() => a === "Exacto" ? pos.setCashReceived(Math.ceil(total)) : pos.setCashReceived(parseFloat(a))} className="h-9 bg-[#F5F3F0] border border-[#E8E4E0] rounded-lg text-xs font-medium">{a === "Exacto" ? "Exacto" : `RD$${a}`}</button>)}</div>}
        <div className="flex gap-2 mb-4">
          <button onClick={() => pos.setShowDiscountModal(true)} className="flex-1 h-11 bg-white border border-[#E8E4E0] rounded-xl flex items-center justify-center gap-2 text-xs font-medium hover:border-[#F5A623]"><TagIcon className="w-4 h-4 text-[#F5A623]" />Descuento</button>
          <button onClick={() => { pos.clearCart(); pos.setCashReceived(0); }} className="w-20 h-11 bg-white border border-[#E8E4E0] rounded-xl flex items-center justify-center hover:bg-[#FFF0F0]"><Trash2 className="w-4 h-4 text-[#E53935]" /></button>
        </div>
        <button onClick={() => pos.cart.length > 0 && pos.setShowPaymentModal(true)} disabled={pos.cart.length === 0} className={`w-full h-14 rounded-xl text-base font-semibold text-white transition-all mt-auto ${pos.cart.length > 0 ? "bg-[#E87040] shadow-[0_2px_0_#B85020] active:shadow-none active:translate-y-[2px]" : "bg-[#D5CFC9] cursor-not-allowed opacity-50"}`}>Cobrar RD${total.toLocaleString()}</button>
      </div>
      {pos.showPaymentModal && <PaymentModal total={total} onClose={() => pos.setShowPaymentModal(false)} />}
      {pos.showDiscountModal && <DiscountModal subtotal={subtotal} onClose={() => pos.setShowDiscountModal(false)} />}
      {pos.showReceiptModal && <ReceiptModal onClose={() => { pos.setShowReceiptModal(false); pos.clearCart(); pos.setCashReceived(0); }} />}
    </div>
  );
}
