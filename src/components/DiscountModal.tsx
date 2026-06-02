import { useState } from "react";
import { X } from "lucide-react";
import { usePos } from "@/context/PosContext";

interface Props { subtotal: number; onClose: () => void; }
export default function DiscountModal({ subtotal, onClose }: Props) {
  const pos = usePos();
  const [tab, setTab] = useState<"percent" | "fixed">("percent");
  const [selected, setSelected] = useState<number | null>(null);
  const [custom, setCustom] = useState("");
  const presets = tab === "percent" ? [5, 10, 15, 20, 25] : [100, 200, 500, 1000];
  const value = selected !== null ? selected : parseFloat(custom || "0");
  const discountAmount = tab === "percent" ? subtotal * (value / 100) : value;
  const newTotal = Math.max(0, subtotal - discountAmount);
  const apply = () => { if (value > 0) pos.setDiscount({ type: tab, value }); onClose(); };
  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center">
      <div className="absolute inset-0 bg-[rgba(26,24,22,0.5)]" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[400px]">
        <div className="flex items-center justify-between p-5 border-b border-[#F5F3F0]"><h2 className="text-lg font-bold text-[#1A1A1A]">Aplicar Descuento</h2><button onClick={onClose} className="p-1 rounded-lg hover:bg-[#F5F3F0]"><X className="w-5 h-5 text-[#9B9590]" /></button></div>
        <div className="p-5">
          <div className="bg-white rounded-xl p-1 flex border border-[#E8E4E0] mb-4">
            <button onClick={() => { setTab("percent"); setSelected(null); setCustom(""); }} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tab === "percent" ? "bg-[#E87040] text-white" : "text-[#6B6560]"}`}>Porcentaje %</button>
            <button onClick={() => { setTab("fixed"); setSelected(null); setCustom(""); }} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tab === "fixed" ? "bg-[#E87040] text-white" : "text-[#6B6560]"}`}>Monto Fijo RD$</button>
          </div>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {presets.map(p => <button key={p} onClick={() => { setSelected(p); setCustom(""); }} className={`h-12 border rounded-xl text-sm font-medium transition-all ${selected === p ? "border-[#E87040] bg-[#FFF5F0] text-[#E87040]" : "border-[#E8E4E0]"}`}>{tab === "percent" ? `${p}%` : `RD$${p}`}</button>)}
            <button onClick={() => setSelected(-1)} className={`h-12 border rounded-xl text-sm font-medium transition-all ${selected === -1 ? "border-[#E87040] bg-[#FFF5F0] text-[#E87040]" : "border-[#E8E4E0]"}`}>Personalizado</button>
          </div>
          {selected === -1 && <input type="number" value={custom} onChange={e => setCustom(e.target.value)} placeholder={tab === "percent" ? "Porcentaje" : "Monto en RD$"} className="w-full h-12 border-2 border-[#E8E4E0] rounded-xl px-4 text-lg font-semibold outline-none focus:border-[#E87040] mb-4 tabular-nums" />}
          <div className="bg-[#F8F6F3] rounded-xl p-4 mb-4">
            <div className="flex justify-between text-sm mb-1"><span className="text-[#9B9590] line-through">Original: RD${subtotal.toLocaleString()}</span></div>
            <div className="flex justify-between items-center"><span className="text-lg font-bold text-[#4CAF50]">Nuevo Total:</span><span className="text-xl font-bold text-[#4CAF50] tabular-nums">RD${newTotal.toLocaleString()}</span></div>
            {discountAmount > 0 && <p className="text-xs text-[#4CAF50] mt-1 font-medium">Ahorro: RD${discountAmount.toLocaleString()}</p>}
          </div>
          <button onClick={apply} disabled={value <= 0} className={`w-full h-12 rounded-xl text-sm font-semibold text-white transition-all ${value > 0 ? "bg-[#E87040] shadow-[0_2px_0_#B85020]" : "bg-[#D5CFC9] cursor-not-allowed"}`}>Aplicar Descuento</button>
        </div>
      </div>
    </div>
  );
}
