import { useState } from "react";
import { Search } from "lucide-react";
import { trpc } from "@/providers/trpc";

interface Props { onSelect: (c: { id: number; name: string; email: string | null; phone: string | null; loyaltyPoints: number }) => void; }
export default function CustomerSearch({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const { data: customers } = trpc.customer.list.useQuery({ businessId: 1, search: query }, { enabled: query.length > 0 });
  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9B9590]" />
        <input type="text" value={query} onChange={e => { setQuery(e.target.value); setIsOpen(true); }} onFocus={() => setIsOpen(true)}
          placeholder="Buscar o agregar cliente..." className="w-full h-10 bg-[#F5F3F0] border border-[#E8E4E0] rounded-lg pl-10 pr-4 text-[13px] outline-none focus:border-[#E87040]" />
      </div>
      {isOpen && query.length > 0 && (<>
        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-[#E8E4E0] shadow-lg z-50 max-h-60 overflow-y-auto">
          {customers && customers.length > 0 ? (<>
            <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#9B9590]">Clientes</div>
            {customers.map(c => (
              <button key={c.id} onClick={() => { onSelect(c); setQuery(c.name); setIsOpen(false); }}
                className="w-full flex items-center px-3 py-2.5 hover:bg-[#F8F6F3] text-left">
                <div className="w-7 h-7 rounded-full bg-[#E87040] flex items-center justify-center mr-2.5 flex-shrink-0"><span className="text-[10px] font-semibold text-white">{c.name.split(" ").map(n => n[0]).join("").slice(0, 2)}</span></div>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium text-[#1A1A1A] truncate">{c.name}</p><p className="text-[11px] text-[#9B9590]">{c.phone || ""}</p></div>
              </button>
            ))}
          </>) : (<div className="px-3 py-4 text-center"><p className="text-sm text-[#9B9590]">No se encontraron</p></div>)}
        </div>
      </>)}
    </div>
  );
}
