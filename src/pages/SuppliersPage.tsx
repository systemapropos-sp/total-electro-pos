import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { ArrowLeft, Truck, Phone, Mail, MapPin, X, Package } from "lucide-react";

export default function SuppliersPage() {
  const navigate = useNavigate();
  const businessId = 1;
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);
  const { data: suppliers, isLoading } = trpc.supplier.list.useQuery({ businessId });
  const { data: purchases } = trpc.supplier.getPurchases.useQuery({ businessId });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Suplidores</h1>
            <p className="text-sm text-gray-500 mt-1">{suppliers?.length || 0} suplidores registrados</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full text-center py-8 text-gray-400">Cargando...</div>
        ) : suppliers?.length === 0 ? (
          <div className="col-span-full text-center py-8 text-gray-400">No hay suplidores registrados</div>
        ) : suppliers?.map(s => (
          <div key={s.id} onClick={() => setSelectedSupplier(s)} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Truck size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 text-sm truncate">{s.name}</h3>
                {s.contactName && <p className="text-xs text-gray-500">{s.contactName}</p>}
              </div>
            </div>
            <div className="mt-3 space-y-1">
              {s.phone && <div className="flex items-center gap-1.5 text-xs text-gray-500"><Phone size={12} /> {s.phone}</div>}
              {s.email && <div className="flex items-center gap-1.5 text-xs text-gray-500"><Mail size={12} /> {s.email}</div>}
            </div>
            <div className="mt-3 pt-2 border-t border-gray-50 flex items-center gap-1 text-xs text-gray-500">
              <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${s.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                {s.isActive ? "Activo" : "Inactivo"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {purchases && purchases.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Compras Recientes</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Compra</th>
                  <th className="text-left px-4 py-3 font-medium">Suplidor</th>
                  <th className="text-left px-4 py-3 font-medium">Fecha</th>
                  <th className="text-right px-4 py-3 font-medium">Total</th>
                  <th className="text-center px-4 py-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {purchases.slice(0, 10).map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{p.purchaseNumber}</td>
                    <td className="px-4 py-3 text-gray-600">{p.supplier?.name || "-"}</td>
                    <td className="px-4 py-3 text-gray-500">{p.orderDate ? new Date(p.orderDate).toLocaleDateString() : "-"}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">RD$ {parseFloat(p.total).toFixed(2)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${p.status === "received" ? "bg-emerald-50 text-emerald-700" : p.status === "ordered" ? "bg-blue-50 text-blue-700" : p.status === "partial" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-500"}`}>
                        {p.status === "received" ? "Recibida" : p.status === "ordered" ? "Ordenada" : p.status === "partial" ? "Parcial" : "Cancelada"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedSupplier && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Detalle del Suplidor</h2>
              <button onClick={() => setSelectedSupplier(null)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Truck size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedSupplier.name}</h3>
                  <p className="text-xs text-gray-500">{selectedSupplier.contactName || "Sin contacto"}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 text-sm">
                {selectedSupplier.phone && <div className="bg-gray-50 rounded-lg p-3 flex items-center gap-2"><Phone size={14} className="text-gray-400" /><span className="font-medium text-gray-900">{selectedSupplier.phone}</span></div>}
                {selectedSupplier.email && <div className="bg-gray-50 rounded-lg p-3 flex items-center gap-2"><Mail size={14} className="text-gray-400" /><span className="font-medium text-gray-900">{selectedSupplier.email}</span></div>}
                {selectedSupplier.address && <div className="bg-gray-50 rounded-lg p-3 flex items-center gap-2"><MapPin size={14} className="text-gray-400" /><span className="font-medium text-gray-900">{selectedSupplier.address}</span></div>}
                {selectedSupplier.taxId && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">RNC</div><div className="font-medium text-gray-900">{selectedSupplier.taxId}</div></div>}
                {selectedSupplier.paymentTerms && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Terminos de Pago</div><div className="font-medium text-gray-900">{selectedSupplier.paymentTerms}</div></div>}
                {selectedSupplier.notes && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Notas</div><div className="text-gray-700 text-sm">{selectedSupplier.notes}</div></div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
