import { CheckCircle, Printer, Mail, Plus } from "lucide-react";
import { useCartTotals } from "@/context/PosContext";

interface Props { onClose: () => void; }
export default function ReceiptModal({ onClose }: Props) {
  const { subtotal, discountAmount, taxAmount, total, itemCount } = useCartTotals();
  const now = new Date();
  const dateStr = now.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
  const timeStr = now.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  const txnId = `TXN-${now.toISOString().slice(0,10).replace(/-/g,"")}-${String(Math.floor(Math.random()*999)).padStart(3,"0")}`;
  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center">
      <div className="absolute inset-0 bg-[rgba(26,24,22,0.5)]" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[420px] max-h-[90vh] overflow-y-auto">
        <div className="text-center pt-6 pb-4">
          <div className="w-14 h-14 bg-[#E8F5E9] rounded-full flex items-center justify-center mx-auto mb-3"><CheckCircle className="w-7 h-7 text-[#4CAF50]" /></div>
          <h2 className="text-lg font-bold text-[#1A1A1A]">Pago Exitoso!</h2>
        </div>
        <div className="mx-5 bg-white border border-[#E8E4E0] rounded-xl p-5" style={{ fontFamily: "monospace", fontSize: "11px", lineHeight: "1.5" }}>
          <div className="text-center mb-3"><p className="font-bold text-base">TOTAL ELECTRODOMESTICOS</p><p className="text-xs text-[#9B9590]">Av. 27 de Febrero #105</p><p className="text-xs text-[#9B9590]">Santo Domingo, DN</p><p className="text-xs text-[#9B9590]">Tel: (809) 555-0100</p><p className="text-xs text-[#9B9590]">RNC: 101-23456-7</p></div>
          <div className="border-t border-dashed border-[#D5CFC9] my-2" />
          <div className="flex justify-between text-xs text-[#6B6560] mb-1"><span>{dateStr} {timeStr}</span><span className="text-[#9B9590]">{txnId}</span></div>
          <div className="border-t border-dashed border-[#D5CFC9] my-2" />
          <div className="flex justify-between text-xs"><span className="text-[#9B9590]">{itemCount} articulos</span><span className="font-medium">RD${subtotal.toLocaleString()}</span></div>
          <div className="border-t border-dashed border-[#D5CFC9] my-2" />
          <div className="space-y-1 text-xs">
            <div className="flex justify-between"><span className="text-[#6B6560]">Subtotal</span><span>RD${subtotal.toLocaleString()}</span></div>
            {discountAmount > 0 && <div className="flex justify-between text-[#4CAF50]"><span>Descuento</span><span>-RD${discountAmount.toLocaleString()}</span></div>}
            <div className="flex justify-between"><span className="text-[#6B6560]">ITBIS (18%)</span><span>RD${taxAmount.toLocaleString()}</span></div>
            <div className="flex justify-between text-sm font-bold pt-1"><span>TOTAL</span><span>RD${total.toLocaleString()}</span></div>
          </div>
          <div className="border-t border-dashed border-[#D5CFC9] my-2" />
          <p className="text-center text-xs text-[#6B6560] mt-3">Gracias por su compra!<br/>Cambios dentro de 30 dias con factura original.</p>
        </div>
        <div className="p-5 space-y-2.5">
          <div className="flex gap-2.5">
            <button className="flex-1 h-11 bg-white border border-[#E8E4E0] rounded-xl flex items-center justify-center gap-2 text-sm font-medium hover:bg-[#F8F6F3]"><Printer className="w-4 h-4" />Imprimir</button>
            <button className="flex-1 h-11 bg-white border border-[#E8E4E0] rounded-xl flex items-center justify-center gap-2 text-sm font-medium hover:bg-[#F8F6F3]"><Mail className="w-4 h-4" />Email</button>
          </div>
          <button onClick={onClose} className="w-full h-12 bg-[#E87040] hover:bg-[#D56030] rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-[0_2px_0_#B85020]"><Plus className="w-4 h-4" />Nueva Venta</button>
        </div>
      </div>
    </div>
  );
}
