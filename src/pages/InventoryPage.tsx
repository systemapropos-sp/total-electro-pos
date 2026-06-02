import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { Search, ArrowLeft, Package, AlertTriangle, Plus, Minus, X, Tag } from "lucide-react";
import { getProductImage } from "@/lib/productImages";

export default function InventoryPage() {
  const navigate = useNavigate();
  const businessId = 1;
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<number | "all">("all");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const { data: products, isLoading } = trpc.product.list.useQuery({ businessId, search: search || undefined, categoryId: categoryFilter === "all" ? undefined : categoryFilter });
  const { data: categories } = trpc.category.list.useQuery({ businessId });
  const utils = trpc.useUtils();

  const lowStockProducts = (products || []).filter(p => p.stockQuantity <= (p.minStockLevel || 5));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Inventario</h1>
            <p className="text-sm text-gray-500 mt-1">{products?.length || 0} productos - {lowStockProducts.length} con bajo stock</p>
          </div>
        </div>
      </div>

      {lowStockProducts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-rose-600" />
            <h2 className="font-semibold text-rose-900">Productos con Bajo Stock ({lowStockProducts.length})</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStockProducts.map(p => (
              <span key={p.id} className="inline-flex items-center gap-1 bg-white border border-rose-200 rounded-full px-3 py-1 text-xs text-rose-700">
                {p.name} ({p.stockQuantity} restantes)
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Buscar productos por nombre o SKU..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" />
        </div>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value === "all" ? "all" : parseInt(e.target.value))} className="px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040] bg-white">
          <option value="all">Todas las categorias</option>
          {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Producto</th>
                <th className="text-left px-4 py-3 font-medium">SKU</th>
                <th className="text-left px-4 py-3 font-medium">Categoria</th>
                <th className="text-right px-4 py-3 font-medium">Precio</th>
                <th className="text-center px-4 py-3 font-medium">Stock</th>
                <th className="text-center px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">Cargando...</td></tr>
              ) : products?.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400">No hay productos</td></tr>
              ) : products?.map(p => (
                <tr key={p.id} onClick={() => setSelectedProduct(p)} className="hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={getProductImage(p.sku)} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100" onError={e => { (e.target as HTMLImageElement).src = "/images/nevera_lg_21.png"; }} />
                      <span className="font-medium text-gray-900">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{p.sku}</td>
                  <td className="px-4 py-3 text-gray-600">{p.category?.name || "-"}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">RD$ {parseFloat(p.salePrice).toFixed(2)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${p.stockQuantity <= (p.minStockLevel || 5) ? "bg-rose-50 text-rose-700" : p.stockQuantity <= 10 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                      {p.stockQuantity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${p.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                      {p.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Detalle del Producto</h2>
              <button onClick={() => setSelectedProduct(null)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-4">
                <img src={getProductImage(selectedProduct.sku)} alt={selectedProduct.name} className="w-20 h-20 rounded-xl object-cover bg-gray-100" onError={e => { (e.target as HTMLImageElement).src = "/images/nevera_lg_21.png"; }} />
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedProduct.name}</h3>
                  <p className="text-xs text-gray-500 font-mono mt-1">{selectedProduct.sku}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{selectedProduct.category?.name || "Sin categoria"}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Precio Venta</div><div className="font-bold text-gray-900">RD$ {parseFloat(selectedProduct.salePrice).toFixed(2)}</div></div>
                <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Precio Costo</div><div className="font-medium text-gray-900">RD$ {parseFloat(selectedProduct.costPrice).toFixed(2)}</div></div>
                <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Stock</div><div className={`font-bold ${selectedProduct.stockQuantity <= (selectedProduct.minStockLevel || 5) ? "text-rose-600" : "text-emerald-600"}`}>{selectedProduct.stockQuantity} unidades</div></div>
                <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Min. Stock</div><div className="font-medium text-gray-900">{selectedProduct.minStockLevel || 5}</div></div>
              </div>
              {selectedProduct.description && <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{selectedProduct.description}</div>}
              <div className="flex gap-2 pt-1">
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${selectedProduct.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                  {selectedProduct.isActive ? "Activo" : "Inactivo"}
                </span>
                {selectedProduct.allowInstallments && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                    <Tag size={10} /> Acepta Apartado
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
