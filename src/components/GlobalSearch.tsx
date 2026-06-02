import { useState, useEffect, useRef } from "react";
import { Search, ShoppingCart, Users, Package } from "lucide-react";
import { trpc } from "@/providers/trpc";

interface Props { isOpen: boolean; onClose: () => void; onSelectProduct: () => void; onSelectCustomer: () => void; }
export default function GlobalSearch({ isOpen, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"products" | "customers">("products");
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: products } = trpc.product.list.useQuery({ businessId: 1, search: query }, { enabled: isOpen && activeTab === "products" && query.length > 0 });
  const { data: customers } = trpc.customer.list.useQuery({ businessId: 1, search: query }, { enabled: isOpen && activeTab === "customers" && query.length > 0 });
  useEffect(() => { if (isOpen) setTimeout(() => inputRef.current?.focus(), 100); else setQuery(""); }, [isOpen]);
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key === "Escape" && isOpen) onClose(); }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, [isOpen, onClose]);
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[600] flex items-start justify-center pt-[15vh]" onClick={onClose}>
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#E8E4E0] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center px-4 py-3 border-b border-[#F5F3F0]"><Search className="w-5 h-5 text-[#9B9590] mr-3" /><input ref={inputRef} type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar productos, clientes..." className="flex-1 text-sm outline-none text-[#1A1A1A] placeholder:text-[#9B9590]" /><kbd className="text-[10px] bg-[#F5F3F0] text-[#9B9590] px-1.5 py-0.5 rounded">ESC</kbd></div>
        <div className="flex px-4 pt-2 gap-4">
          <button onClick={() => setActiveTab("products")} className={`text-xs font-medium pb-2 border-b-2 transition-colors ${activeTab === "products" ? "text-[#E87040] border-[#E87040]" : "text-[#9B9590] border-transparent"}`}><Package className="w-3.5 h-3.5 inline mr-1" />Productos</button>
          <button onClick={() => setActiveTab("customers")} className={`text-xs font-medium pb-2 border-b-2 transition-colors ${activeTab === "customers" ? "text-[#E87040] border-[#E87040]" : "text-[#9B9590] border-transparent"}`}><Users className="w-3.5 h-3.5 inline mr-1" />Clientes</button>
        </div>
        <div className="max-h-[300px] overflow-y-auto py-2">
          {activeTab === "products" && products && products.length > 0 && products.map(p => (
            <div key={p.id} className="w-full flex items-center px-4 py-2.5 hover:bg-[#F8F6F3] transition-colors text-left">
              <div className="w-8 h-8 rounded-lg bg-[#F5F3F0] flex items-center justify-center mr-3"><Package className="w-4 h-4 text-[#9B9590]" /></div>
              <div className="flex-1 min-w-0"><p className="text-sm font-medium text-[#1A1A1A] truncate">{p.name}</p><p className="text-[11px] text-[#9B9590]">{p.sku}</p></div>
              <span className="text-sm font-semibold text-[#1A1A1A]">RD${parseFloat(p.salePrice).toLocaleString()}</span>
            </div>
          ))}
          {activeTab === "customers" && customers && customers.length > 0 && customers.map(c => (
            <div key={c.id} className="w-full flex items-center px-4 py-2.5 hover:bg-[#F8F6F3] transition-colors text-left">
              <div className="w-8 h-8 rounded-full bg-[#E87040] flex items-center justify-center mr-3"><span className="text-xs font-semibold text-white">{c.name.split(" ").map(n => n[0]).join("").slice(0,2)}</span></div>
              <div className="flex-1 min-w-0"><p className="text-sm font-medium text-[#1A1A1A] truncate">{c.name}</p><p className="text-[11px] text-[#9B9590]">{c.phone}</p></div>
            </div>
          ))}
          {query.length === 0 && <div className="px-4 py-6 text-center"><p className="text-sm text-[#9B9590]">Escribe para buscar...</p></div>}
        </div>
      </div>
    </div>
  );
}
