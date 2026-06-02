import { useEffect, useState } from "react";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { DollarSign, ShoppingCart, Users, Package, CreditCard, TrendingUp, Clock } from "lucide-react";

export default function DashboardPage() {
  const navigate = useNavigate();
  const businessId = 1;
  const { data: stats, isLoading } = trpc.dashboard.getStats.useQuery({ businessId });
  const { data: salesChart } = trpc.dashboard.getSalesChart.useQuery({ businessId, days: 7 });
  const { data: topProducts } = trpc.dashboard.getTopProducts.useQuery({ businessId, limit: 5 });
  const { data: paymentMethods } = trpc.dashboard.getPaymentMethods.useQuery({ businessId });

  const statCards = [
    { label: "Ventas Hoy", value: stats ? `RD$ ${stats.todaySales.toFixed(2)}` : "...", sub: `${stats?.todayOrders || 0} ordenes`, icon: DollarSign, color: "bg-emerald-50 text-emerald-600" },
    { label: "Ventas Totales", value: stats ? `RD$ ${stats.totalSales.toFixed(2)}` : "...", sub: `${stats?.totalOrders || 0} ordenes`, icon: TrendingUp, color: "bg-blue-50 text-blue-600" },
    { label: "Productos", value: stats?.totalProducts || 0, sub: "en inventario", icon: Package, color: "bg-amber-50 text-amber-600" },
    { label: "Clientes", value: stats?.totalCustomers || 0, sub: "registrados", icon: Users, color: "bg-purple-50 text-purple-600" },
    { label: "Apartados", value: stats?.pendingInstallments || 0, sub: "pendientes", icon: CreditCard, color: "bg-rose-50 text-rose-600" },
    { label: "Completadas", value: stats?.completedOrders || 0, sub: "ordenes", icon: ShoppingCart, color: "bg-cyan-50 text-cyan-600" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Resumen de Total Electrodomesticos</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate("/pos")} className="px-4 py-2 bg-[#E87040] text-white rounded-lg hover:bg-[#d56338] transition-colors text-sm font-medium">
            Abrir POS
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((s, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center`}>
                <s.icon size={20} />
              </div>
            </div>
            <div className="text-xl font-bold text-gray-900">{s.value}</div>
            <div className="text-xs text-gray-500 mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Ventas por Dia</h2>
          <div className="space-y-2">
            {salesChart && salesChart.length > 0 ? salesChart.slice(-7).map((d, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-24 shrink-0">{d.date}</span>
                <div className="flex-1 bg-gray-50 rounded-full h-6 overflow-hidden">
                  <div className="h-full bg-[#E87040] rounded-full transition-all" style={{ width: `${Math.min(100, (d.amount / (Math.max(...salesChart.map(s => s.amount)) || 1)) * 100)}%` }} />
                </div>
                <span className="text-xs font-medium text-gray-700 w-20 text-right">RD$ {d.amount.toFixed(0)}</span>
              </div>
            )) : <p className="text-sm text-gray-400">Sin datos de ventas</p>}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Productos Mas Vendidos</h2>
          <div className="space-y-3">
            {topProducts && topProducts.length > 0 ? topProducts.map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-gray-100 text-xs flex items-center justify-center font-medium text-gray-600">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.quantity} vendidos</p>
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
              <div className="text-xs text-gray-500 mt-1 capitalize">{pm.method === "cash" ? "Efectivo" : pm.method === "card" ? "Tarjeta" : pm.method === "digital" ? "Digital" : "Mixto"}</div>
            </div>
          )) : <p className="text-sm text-gray-400 col-span-4">Sin datos</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button onClick={() => navigate("/orders")} className="bg-white rounded-xl border border-gray-100 p-5 text-left hover:shadow-md transition-shadow group">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
            <ShoppingCart size={20} />
          </div>
          <h3 className="font-semibold text-gray-900">Ordenes</h3>
          <p className="text-sm text-gray-500 mt-1">Ver y gestionar ordenes de venta</p>
        </button>
        <button onClick={() => navigate("/customers")} className="bg-white rounded-xl border border-gray-100 p-5 text-left hover:shadow-md transition-shadow group">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center mb-3 group-hover:bg-purple-100 transition-colors">
            <Users size={20} />
          </div>
          <h3 className="font-semibold text-gray-900">Clientes</h3>
          <p className="text-sm text-gray-500 mt-1">Gestionar clientes y apartados</p>
        </button>
        <button onClick={() => navigate("/inventory")} className="bg-white rounded-xl border border-gray-100 p-5 text-left hover:shadow-md transition-shadow group">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3 group-hover:bg-amber-100 transition-colors">
            <Package size={20} />
          </div>
          <h3 className="font-semibold text-gray-900">Inventario</h3>
          <p className="text-sm text-gray-500 mt-1">Productos y stock</p>
        </button>
      </div>
    </div>
  );
}
