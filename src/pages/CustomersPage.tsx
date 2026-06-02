import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { Search, ArrowLeft, Plus, X, Phone, Mail, MapPin, Star, CreditCard } from "lucide-react";

export default function CustomersPage() {
  const navigate = useNavigate();
  const businessId = 1;
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const { data: customers, isLoading } = trpc.customer.list.useQuery({ businessId, search: search || undefined });
  const utils = trpc.useUtils();
  const createCustomer = trpc.customer.create.useMutation({
    onSuccess: () => { setShowAdd(false); utils.customer.list.invalidate(); }
  });

  const [formData, setFormData] = useState({ name: "", email: "", phone: "", address: "", city: "", idNumber: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    createCustomer.mutate({ businessId, ...formData });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
            <p className="text-sm text-gray-500 mt-1">{customers?.length || 0} clientes registrados</p>
          </div>
        </div>
        <button onClick={() => setShowAdd(true)} className="px-4 py-2 bg-[#E87040] text-white rounded-lg hover:bg-[#d56338] transition-colors text-sm font-medium flex items-center gap-2">
          <Plus size={16} /> Agregar Cliente
        </button>
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" placeholder="Buscar clientes por nombre, email o telefono..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full text-center py-8 text-gray-400">Cargando clientes...</div>
        ) : customers?.length === 0 ? (
          <div className="col-span-full text-center py-8 text-gray-400">No hay clientes registrados</div>
        ) : customers?.map(c => (
          <div key={c.id} onClick={() => setSelectedCustomer(c)} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-full bg-[#E87040]/10 flex items-center justify-center text-[#E87040] font-semibold text-sm">
                {c.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div className="flex items-center gap-1 text-amber-500">
                <Star size={14} fill="currentColor" />
                <span className="text-xs font-medium">{c.loyaltyPoints || 0}</span>
              </div>
            </div>
            <h3 className="font-semibold text-gray-900 mt-3 text-sm">{c.name}</h3>
            <div className="space-y-1 mt-2">
              {c.phone && <div className="flex items-center gap-1.5 text-xs text-gray-500"><Phone size={12} /> {c.phone}</div>}
              {c.email && <div className="flex items-center gap-1.5 text-xs text-gray-500"><Mail size={12} /> {c.email}</div>}
              {c.city && <div className="flex items-center gap-1.5 text-xs text-gray-500"><MapPin size={12} /> {c.city}</div>}
            </div>
            {parseFloat(c.creditLimit || "0") > 0 && (
              <div className="mt-3 flex items-center gap-1.5 text-xs text-amber-600 bg-amber-50 rounded-lg px-2 py-1">
                <CreditCard size={12} /> Limite: RD$ {parseFloat(c.creditLimit).toFixed(2)}
              </div>
            )}
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Agregar Cliente</h2>
              <button onClick={() => setShowAdd(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-4 space-y-3">
              <div><label className="text-xs font-medium text-gray-700 mb-1 block">Nombre *</label><input required value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" placeholder="Nombre completo" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-gray-700 mb-1 block">Telefono</label><input value={formData.phone} onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" placeholder="809-000-0000" /></div>
                <div><label className="text-xs font-medium text-gray-700 mb-1 block">Email</label><input type="email" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" placeholder="email@ejemplo.com" /></div>
              </div>
              <div><label className="text-xs font-medium text-gray-700 mb-1 block">Direccion</label><input value={formData.address} onChange={e => setFormData(p => ({ ...p, address: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" placeholder="Calle, numero, sector" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-gray-700 mb-1 block">Ciudad</label><input value={formData.city} onChange={e => setFormData(p => ({ ...p, city: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" placeholder="Santo Domingo" /></div>
                <div><label className="text-xs font-medium text-gray-700 mb-1 block">Cedula/RNC</label><input value={formData.idNumber} onChange={e => setFormData(p => ({ ...p, idNumber: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" placeholder="001-0000000-0" /></div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">Cancelar</button>
                <button type="submit" disabled={createCustomer.isPending} className="flex-1 py-2.5 bg-[#E87040] text-white rounded-lg text-sm font-medium hover:bg-[#d56338] transition-colors disabled:opacity-50">{createCustomer.isPending ? "Guardando..." : "Guardar"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Detalle del Cliente</h2>
              <button onClick={() => setSelectedCustomer(null)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full bg-[#E87040]/10 flex items-center justify-center text-[#E87040] font-bold text-lg">
                  {selectedCustomer.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedCustomer.name}</h3>
                  <p className="text-xs text-gray-500">Cliente desde {new Date(selectedCustomer.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {selectedCustomer.phone && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Telefono</div><div className="font-medium text-gray-900 flex items-center gap-1"><Phone size={12} /> {selectedCustomer.phone}</div></div>}
                {selectedCustomer.email && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Email</div><div className="font-medium text-gray-900 flex items-center gap-1"><Mail size={12} /> {selectedCustomer.email}</div></div>}
                {selectedCustomer.address && <div className="bg-gray-50 rounded-lg p-3 col-span-2"><div className="text-gray-500 text-xs">Direccion</div><div className="font-medium text-gray-900 flex items-center gap-1"><MapPin size={12} /> {selectedCustomer.address}{selectedCustomer.city ? `, ${selectedCustomer.city}` : ""}</div></div>}
                <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Puntos Fidelidad</div><div className="font-medium text-amber-600 flex items-center gap-1"><Star size={12} /> {selectedCustomer.loyaltyPoints || 0}</div></div>
                {selectedCustomer.idNumber && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Cedula/RNC</div><div className="font-medium text-gray-900">{selectedCustomer.idNumber}</div></div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
