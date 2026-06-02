import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { Search, Eye, CreditCard, Calendar, User, ArrowLeft, X, CheckCircle, Clock, Ban } from "lucide-react";

type OrderStatus = "pending" | "processing" | "completed" | "cancelled" | "on_hold" | "refunded";
type PaymentStatus = "pending" | "partial" | "paid" | "overdue";

const statusColors: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-gray-50 text-gray-700 border-gray-200",
  on_hold: "bg-purple-50 text-purple-700 border-purple-200",
  refunded: "bg-rose-50 text-rose-700 border-rose-200",
};
const statusLabels: Record<OrderStatus, string> = {
  pending: "Pendiente", processing: "Procesando", completed: "Completada",
  cancelled: "Cancelada", on_hold: "En Espera", refunded: "Reembolsada",
};
const paymentStatusColors: Record<PaymentStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  partial: "bg-blue-50 text-blue-700",
  paid: "bg-emerald-50 text-emerald-700",
  overdue: "bg-rose-50 text-rose-700",
};
const paymentStatusLabels: Record<PaymentStatus, string> = {
  pending: "Pendiente", partial: "Parcial", paid: "Pagada", overdue: "Vencida",
};

export default function OrdersPage() {
  const navigate = useNavigate();
  const businessId = 1;
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const { data: orders, isLoading } = trpc.order.list.useQuery({ businessId });
  const { data: pendingInstallments } = trpc.order.getPendingInstallments.useQuery({ businessId });
  const updateStatus = trpc.order.updateStatus.useMutation({
    onSuccess: () => { setSelectedOrder(null); utils.order.list.invalidate(); utils.order.getPendingInstallments.invalidate(); }
  });
  const utils = trpc.useUtils();

  const filteredOrders = (orders || []).filter(o => {
    const matchesSearch = !search || o.orderNumber.toLowerCase().includes(search.toLowerCase()) || (o.customer?.name || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const tabs = [
    { key: "all", label: "Todas" },
    { key: "pending", label: "Pendientes" },
    { key: "processing", label: "Procesando" },
    { key: "completed", label: "Completadas" },
    { key: "cancelled", label: "Canceladas" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Ordenes de Venta</h1>
            <p className="text-sm text-gray-500 mt-1">{filteredOrders.length} ordenes encontradas</p>
          </div>
        </div>
        <button onClick={() => navigate("/pos")} className="px-4 py-2 bg-[#E87040] text-white rounded-lg hover:bg-[#d56338] transition-colors text-sm font-medium">
          Nueva Venta
        </button>
      </div>

      {pendingInstallments && pendingInstallments.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <CreditCard size={18} className="text-amber-600" />
            <h2 className="font-semibold text-amber-900">Apartados Pendientes ({pendingInstallments.length})</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingInstallments.slice(0, 6).map(inst => (
              <div key={inst.id} className="bg-white rounded-lg p-3 border border-amber-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{inst.customer?.name || "Sin cliente"}</span>
                  <span className="text-sm font-bold text-amber-700">RD$ {parseFloat(inst.total).toFixed(2)}</span>
                </div>
                <div className="text-xs text-gray-500 mt-1">{inst.orderNumber} - Pagado: RD$ {parseFloat(inst.paidAmount).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Buscar por numero o cliente..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" />
        </div>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setStatusFilter(t.key as any)} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${statusFilter === t.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Orden</th>
                <th className="text-left px-4 py-3 font-medium">Cliente</th>
                <th className="text-left px-4 py-3 font-medium">Fecha</th>
                <th className="text-right px-4 py-3 font-medium">Total</th>
                <th className="text-center px-4 py-3 font-medium">Estado</th>
                <th className="text-center px-4 py-3 font-medium">Pago</th>
                <th className="text-center px-4 py-3 font-medium">Accion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">Cargando...</td></tr>
              ) : filteredOrders.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No hay ordenes</td></tr>
              ) : filteredOrders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{o.orderNumber}</td>
                  <td className="px-4 py-3 text-gray-600">{o.customer?.name || "General"}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">RD$ {parseFloat(o.total).toFixed(2)}</td>
                  <td className="px-4 py-3 text-center"><span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[o.status as OrderStatus] || statusColors.pending}`}>{statusLabels[o.status as OrderStatus] || o.status}</span></td>
                  <td className="px-4 py-3 text-center"><span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${paymentStatusColors[o.paymentStatus as PaymentStatus] || paymentStatusColors.pending}`}>{paymentStatusLabels[o.paymentStatus as PaymentStatus] || o.paymentStatus}</span></td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => setSelectedOrder(o)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-500">
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex items-center justify-between rounded-t-xl">
              <h2 className="text-lg font-semibold text-gray-900">Detalle de Orden</h2>
              <button onClick={() => setSelectedOrder(null)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Orden</div><div className="font-medium text-gray-900">{selectedOrder.orderNumber}</div></div>
                <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Fecha</div><div className="font-medium text-gray-900">{new Date(selectedOrder.createdAt).toLocaleString()}</div></div>
                <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Cliente</div><div className="font-medium text-gray-900">{selectedOrder.customer?.name || "General"}</div></div>
                <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Metodo de Pago</div><div className="font-medium text-gray-900 capitalize">{selectedOrder.paymentMethod || "Efectivo"}</div></div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Productos</h3>
                <div className="space-y-1">
                  {(selectedOrder.items || []).map((item: any, i: number) => (
                    <div key={i} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-50">
                      <span className="text-gray-700">{item.quantity}x {item.productName}</span>
                      <span className="font-medium text-gray-900">RD$ {parseFloat(item.totalPrice).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-gray-100 pt-3 space-y-1 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>RD$ {parseFloat(selectedOrder.subtotal).toFixed(2)}</span></div>
                <div className="flex justify-between text-gray-600"><span>ITBIS</span><span>RD$ {parseFloat(selectedOrder.taxAmount).toFixed(2)}</span></div>
                {parseFloat(selectedOrder.discountAmount) > 0 && <div className="flex justify-between text-emerald-600"><span>Descuento</span><span>-RD$ {parseFloat(selectedOrder.discountAmount).toFixed(2)}</span></div>}
                <div className="flex justify-between text-lg font-bold text-gray-900 pt-1 border-t border-gray-100"><span>Total</span><span>RD$ {parseFloat(selectedOrder.total).toFixed(2)}</span></div>
              </div>
              <div className="flex gap-2 pt-2">
                {selectedOrder.status === "pending" && (
                  <button onClick={() => updateStatus.mutate({ id: selectedOrder.id, status: "processing" })} className="flex-1 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors">Procesar</button>
                )}
                {selectedOrder.status === "processing" && (
                  <button onClick={() => updateStatus.mutate({ id: selectedOrder.id, status: "completed" })} className="flex-1 py-2 bg-emerald-500 text-white rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors">Completar</button>
                )}
                {(selectedOrder.status === "pending" || selectedOrder.status === "processing") && (
                  <button onClick={() => updateStatus.mutate({ id: selectedOrder.id, status: "cancelled" })} className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors">Cancelar</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
