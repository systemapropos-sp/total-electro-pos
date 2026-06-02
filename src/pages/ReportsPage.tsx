import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { ArrowLeft, TrendingUp, DollarSign, ShoppingCart, Users, Calendar, BarChart3 } from "lucide-react";

export default function ReportsPage() {
  const navigate = useNavigate();
  const businessId = 1;
  const [period, setPeriod] = useState<7 | 30 | 90>(7);
  const { data: stats } = trpc.dashboard.getStats.useQuery({ businessId });
  const { data: salesChart } = trpc.dashboard.getSalesChart.useQuery({ businessId, days: period });
  const { data: topProducts } = trpc.dashboard.getTopProducts.useQuery({ businessId, limit: 10 });
  const { data: paymentMethods } = trpc.dashboard.getPaymentMethods.useQuery({ businessId });
  const { data: orders } = trpc.order.list.useQuery({ businessId });

  const totalRevenue = salesChart?.reduce((a, s) => a + s.amount, 0) || 0;
  const avgOrderValue = stats && stats.totalOrders > 0 ? stats.totalSales / stats.totalOrders : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
            <p className="text-sm text-gray-500 mt-1">Analisis de ventas y rendimiento</p>
          </div>
        </div>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {[7, 30, 90].map(d => (
            <button key={d} onClick={() => setPeriod(d as 7 | 30 | 90)} className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${period === d ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
              {d} dias
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><DollarSign size={16} /></div>
            <span className="text-xs text-gray-500">Ventas del Periodo</span>
          </div>
          <div className="text-xl font-bold text-gray-900">RD$ {totalRevenue.toFixed(2)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><ShoppingCart size={16} /></div>
            <span className="text-xs text-gray-500">Total Ordenes</span>
          </div>
          <div className="text-xl font-bold text-gray-900">{stats?.totalOrders || 0}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center"><BarChart3 size={16} /></div>
            <span className="text-xs text-gray-500">Promedio por Orden</span>
          </div>
          <div className="text-xl font-bold text-gray-900">RD$ {avgOrderValue.toFixed(2)}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center"><Users size={16} /></div>
            <span className="text-xs text-gray-500">Clientes</span>
          </div>
          <div className="text-xl font-bold text-gray-900">{stats?.totalCustomers || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Ventas por Dia</h2>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {salesChart && salesChart.length > 0 ? [...salesChart].reverse().map((d, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-24 shrink-0">{d.date}</span>
                <div className="flex-1 bg-gray-50 rounded-full h-6 overflow-hidden relative">
                  <div className="h-full bg-[#E87040] rounded-full transition-all" style={{ width: `${Math.min(100, (d.amount / (Math.max(...salesChart.map(s => s.amount)) || 1)) * 100)}%` }} />
                </div>
                <span className="text-xs font-medium text-gray-700 w-20 text-right">RD$ {d.amount.toFixed(0)}</span>
              </div>
            )) : <p className="text-sm text-gray-400">Sin datos para el periodo seleccionado</p>}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Productos Mas Vendidos</h2>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {topProducts && topProducts.length > 0 ? topProducts.map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-gray-100 text-xs flex items-center justify-center font-medium text-gray-600">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.quantity} unidades</p>
                </div>
                <span className="text-sm font-semibold text-gray-900">RD$ {p.revenue.toFixed(2)}</span>
              </div>
            )) : <p className="text-sm text-gray-400">Sin datos</p>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Metodos de Pago</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {paymentMethods && paymentMethods.length > 0 ? paymentMethods.map((pm, i) => (
            <div key={i} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-bold text-gray-900">RD$ {pm.amount.toFixed(2)}</div>
              <div className="text-xs text-gray-500 mt-1 capitalize">
                {pm.method === "cash" ? "Efectivo" : pm.method === "card" ? "Tarjeta" : pm.method === "digital" ? "Digital" : "Mixto"}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {stats && stats.totalSales > 0 ? ((pm.amount / stats.totalSales) * 100).toFixed(1) : 0}%
              </div>
            </div>
          )) : <p className="text-sm text-gray-400 col-span-4">Sin datos</p>}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Resumen por Estado</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Pendientes", count: (orders || []).filter(o => o.status === "pending").length, color: "text-amber-600 bg-amber-50" },
            { label: "Procesando", count: (orders || []).filter(o => o.status === "processing").length, color: "text-blue-600 bg-blue-50" },
            { label: "Completadas", count: (orders || []).filter(o => o.status === "completed").length, color: "text-emerald-600 bg-emerald-50" },
            { label: "Canceladas", count: (orders || []).filter(o => o.status === "cancelled").length, color: "text-gray-600 bg-gray-50" },
          ].map((s, i) => (
            <div key={i} className={`text-center p-4 rounded-lg ${s.color}`}>
              <div className="text-2xl font-bold">{s.count}</div>
              <div className="text-xs mt-1 opacity-80">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
