import { useState } from "react";
import { X, Banknote, CreditCard, Wallet, Check, Loader2 } from "lucide-react";
import { usePos } from "@/context/PosContext";
import { trpc } from "@/providers/trpc";

interface Props { total: number; onClose: () => void; }
export default function PaymentModal({ total, onClose }: Props) {
  const pos = usePos();
  const [method, setMethod] = useState<"cash" | "card" | "digital">(pos.activePaymentMethod);
  const [cashInput, setCashInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { cart } = usePos();
  const utils = trpc.useUtils();
  const createOrder = trpc.order.create.useMutation({
    onSuccess: (data) => { if (data) { pos.setLastOrder(data.id, data.orderNumber); utils.order.list.invalidate(); utils.dashboard.getStats.invalidate(); } setIsProcessing(false); onClose(); pos.setShowReceiptModal(true); }
  });
  const handlePayment = async () => { setIsProcessing(true); const orderNumber = `ORD-${String(Date.now()).slice(-6)}`; await createOrder.mutateAsync({ businessId: pos.businessId, userId: pos.userId, customerId: pos.activeCustomer?.id, orderNumber, items: cart.map(i => ({ productId: i.id, productName: i.name, sku: i.sku, quantity: i.quantity, unitPrice: i.price.toFixed(2), costPrice: i.costPrice.toFixed(2), totalPrice: (i.price * i.quantity).toFixed(2) })), subtotal: cart.reduce((a, i) => a + i.price * i.quantity, 0).toFixed(2), taxAmount: (total - cart.reduce((a, i) => a + i.price * i.quantity, 0) * 0.82).toFixed(2), total: total.toFixed(2), paymentMethod: method === "cash" ? "cash" : method === "card" ? "card" : "digital" }); };
  const changeDue = Math.max(0, parseFloat(cashInput || "0") - total);
  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center">
      <div className="absolute inset-0 bg-[rgba(26,24,22,0.5)]" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[480px] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-[#F5F3F0]"><h2 className="text-lg font-bold text-[#1A1A1A]">Procesar Pago</h2><button onClick={onClose} className="p-1 rounded-lg hover:bg-[#F5F3F0]"><X className="w-5 h-5 text-[#9B9590]" /></button></div>
        <div className="p-5 text-center"><p className="text-sm text-[#6B6560]">Monto Total</p><p className="text-[28px] font-bold text-[#1A1A1A] tabular-nums">RD${total.toLocaleString()}</p><p className="text-[13px] text-[#9B9590]">{cart.length} articulos</p></div>
        <div className="px-5 pb-4"><div className="grid grid-cols-3 gap-2.5">
          {[{ key: "cash" as const, label: "Efectivo", icon: Banknote }, { key: "card" as const, label: "Tarjeta", icon: CreditCard }, { key: "digital" as const, label: "Digital", icon: Wallet }].map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setMethod(key)} className={`flex flex-col items-center py-4 rounded-xl border-2 transition-all ${method === key ? "border-[#E87040] bg-[#FFF5F0]" : "border-[#E8E4E0]"}`}><Icon className={`w-6 h-6 mb-1.5 ${method === key ? "text-[#E87040]" : "text-[#6B6560]"}`} /><span className={`text-sm font-medium ${method === key ? "text-[#E87040]" : "text-[#6B6560]"}`}>{label}</span></button>
          ))}
        </div></div>
        {method === "cash" && (<div className="px-5 pb-4"><label className="text-xs font-medium text-[#6B6560] mb-2 block">Monto Recibido</label><input type="number" value={cashInput} onChange={e => setCashInput(e.target.value)} placeholder="0.00" className="w-full h-13 text-2xl font-semibold border-2 border-[#E8E4E0] rounded-xl px-4 py-3 outline-none focus:border-[#E87040] tabular-nums" /><div className="grid grid-cols-4 gap-2 mt-3">{["100", "500", "1000", "2000"].map(a => <button key={a} onClick={() => setCashInput(a)} className="h-9 bg-[#F5F3F0] rounded-lg text-sm font-medium hover:bg-[#E8E4E0]">RD${a}</button>)}</div>{parseFloat(cashInput || "0") >= total && <p className="text-base font-semibold text-[#4CAF50] mt-3 text-center">Cambio: RD${changeDue.toLocaleString()}</p>}</div>)}
        {method === "card" && (<div className="px-5 pb-4"><div className="bg-[#F8F6F3] rounded-xl p-6 text-center"><CreditCard className="w-12 h-12 text-[#D5CFC9] mx-auto mb-2" /><p className="text-sm text-[#6B6560]">Terminal de tarjeta conectada</p><p className="text-xs text-[#9B9590] mt-1">Pase la tarjeta por el lector</p></div></div>)}
        {method === "digital" && (<div className="px-5 pb-4"><div className="bg-[#F8F6F3] rounded-xl p-6 text-center"><Wallet className="w-12 h-12 text-[#D5CFC9] mx-auto mb-2" /><p className="text-sm text-[#6B6560]">Apple Pay / Google Pay</p><p className="text-xs text-[#9B9590] mt-1">Escanea el codigo QR</p></div></div>)}
        <div className="p-5 border-t border-[#F5F3F0]"><button onClick={handlePayment} disabled={isProcessing || (method === "cash" && parseFloat(cashInput || "0") < total)} className={`w-full h-13 rounded-xl text-base font-semibold text-white flex items-center justify-center gap-2 transition-all ${isProcessing || (method === "cash" && parseFloat(cashInput || "0") < total) ? "bg-[#D5CFC9] cursor-not-allowed" : "bg-[#E87040] hover:bg-[#D56030] shadow-[0_2px_0_#B85020]"}`}>{isProcessing ? <><Loader2 className="w-5 h-5 animate-spin" />Procesando...</> : <><Check className="w-5 h-5" />Completar Pago</>}</button></div>
      </div>
    </div>
  );
}
