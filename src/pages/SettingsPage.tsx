import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { ArrowLeft, Store, Receipt, Palette, Globe, Percent, Building2, Save, Check } from "lucide-react";

export default function SettingsPage() {
  const navigate = useNavigate();
  const businessId = 1;
  const { data: business } = trpc.business.get.useQuery({ id: businessId });
  const utils = trpc.useUtils();
  const updateBusiness = trpc.business.update.useMutation({
    onSuccess: () => { utils.business.get.invalidate(); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  });

  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", address: "", taxId: "",
    currency: "DOP", taxRate: "18", language: "es", themeColor: "#E87040",
    receiptHeader: "", receiptFooter: "",
  });
  const [saved, setSaved] = useState(false);

  useState(() => {
    if (business) {
      setFormData({
        name: business.name || "", email: business.email || "", phone: business.phone || "",
        address: business.address || "", taxId: business.taxId || "",
        currency: business.currency || "DOP", taxRate: business.taxRate || "18",
        language: business.language || "es", themeColor: business.themeColor || "#E87040",
        receiptHeader: business.receiptHeader || "", receiptFooter: business.receiptFooter || "",
      });
    }
  });

  useState(() => {
    if (business && !formData.name) {
      setFormData({
        name: business.name || "", email: business.email || "", phone: business.phone || "",
        address: business.address || "", taxId: business.taxId || "",
        currency: business.currency || "DOP", taxRate: String(business.taxRate || "18"),
        language: business.language || "es", themeColor: business.themeColor || "#E87040",
        receiptHeader: business.receiptHeader || "", receiptFooter: business.receiptFooter || "",
      });
    }
  });

  const handleSave = () => {
    updateBusiness.mutate({
      id: businessId, name: formData.name, email: formData.email || undefined,
      phone: formData.phone || undefined, address: formData.address || undefined,
      taxId: formData.taxId || undefined, currency: formData.currency,
      taxRate: formData.taxRate, language: formData.language,
      themeColor: formData.themeColor,
      receiptHeader: formData.receiptHeader || undefined,
      receiptFooter: formData.receiptFooter || undefined,
    });
  };

  const tabs = [
    { id: "general", label: "General", icon: Store },
    { id: "receipt", label: "Recibo", icon: Receipt },
    { id: "tax", label: "Impuestos", icon: Percent },
  ];
  const [activeTab, setActiveTab] = useState("general");

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configuracion</h1>
          <p className="text-sm text-gray-500 mt-1">Personaliza tu negocio</p>
        </div>
      </div>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === t.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {activeTab === "general" && (
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Store size={18} /> Informacion del Negocio</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs font-medium text-gray-700 mb-1 block">Nombre del Negocio *</label><input value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" /></div>
            <div><label className="text-xs font-medium text-gray-700 mb-1 block">Email</label><input type="email" value={formData.email} onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" /></div>
            <div><label className="text-xs font-medium text-gray-700 mb-1 block">Telefono</label><input value={formData.phone} onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" placeholder="809-000-0000" /></div>
            <div><label className="text-xs font-medium text-gray-700 mb-1 block">RNC / Cedula</label><input value={formData.taxId} onChange={e => setFormData(p => ({ ...p, taxId: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" placeholder="101-00000-0" /></div>
            <div className="md:col-span-2"><label className="text-xs font-medium text-gray-700 mb-1 block">Direccion</label><textarea value={formData.address} onChange={e => setFormData(p => ({ ...p, address: e.target.value }))} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040] resize-none" /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div><label className="text-xs font-medium text-gray-700 mb-1 block">Idioma</label><select value={formData.language} onChange={e => setFormData(p => ({ ...p, language: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040] bg-white"><option value="es">Espanol</option><option value="en">English</option></select></div>
            <div><label className="text-xs font-medium text-gray-700 mb-1 block">Color del Tema</label><div className="flex items-center gap-2"><input type="color" value={formData.themeColor} onChange={e => setFormData(p => ({ ...p, themeColor: e.target.value }))} className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer" /><span className="text-sm text-gray-600">{formData.themeColor}</span></div></div>
          </div>
        </div>
      )}

      {activeTab === "receipt" && (
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Receipt size={18} /> Configuracion de Recibo</h2>
          <div><label className="text-xs font-medium text-gray-700 mb-1 block">Encabezado del Recibo</label><textarea value={formData.receiptHeader} onChange={e => setFormData(p => ({ ...p, receiptHeader: e.target.value }))} rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040] resize-none" placeholder="Mensaje que aparece al inicio del recibo..." /></div>
          <div><label className="text-xs font-medium text-gray-700 mb-1 block">Pie del Recibo</label><textarea value={formData.receiptFooter} onChange={e => setFormData(p => ({ ...p, receiptFooter: e.target.value }))} rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040] resize-none" placeholder="Mensaje que aparece al final del recibo..." /></div>

          <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 mt-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Vista Previa del Recibo</h3>
            <div className="bg-white rounded-lg p-4 border border-dashed border-gray-200 max-w-xs mx-auto text-center space-y-2">
              <div className="text-xs text-gray-500 whitespace-pre-line">{formData.receiptHeader || `${formData.name || "Total Electrodomesticos"}
Tel: ${formData.phone || "809-000-0000"}
RNC: ${formData.taxId || "101-00000-0"}`}</div>
              <div className="border-t border-b border-gray-100 py-2 text-xs">
                <div className="flex justify-between"><span>1x Nevera Samsung</span><span>RD$ 45,000</span></div>
                <div className="flex justify-between"><span>1x Estufa Mabe</span><span>RD$ 32,500</span></div>
              </div>
              <div className="text-xs space-y-1">
                <div className="flex justify-between"><span>Subtotal:</span><span>RD$ 77,500.00</span></div>
                <div className="flex justify-between"><span>ITBIS ({formData.taxRate}%):</span><span>RD$ {(77500 * parseFloat(formData.taxRate) / 100).toFixed(2)}</span></div>
                <div className="flex justify-between font-bold"><span>Total:</span><span>RD$ {(77500 * (1 + parseFloat(formData.taxRate) / 100)).toFixed(2)}</span></div>
              </div>
              <div className="text-xs text-gray-500 whitespace-pre-line">{formData.receiptFooter || "Gracias por su compra!\\nTotal Electrodomesticos"}</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "tax" && (
        <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Percent size={18} /> Impuestos y Moneda</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs font-medium text-gray-700 mb-1 block">Moneda</label><select value={formData.currency} onChange={e => setFormData(p => ({ ...p, currency: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040] bg-white"><option value="DOP">DOP - Peso Dominicano</option><option value="USD">USD - US Dollar</option><option value="EUR">EUR - Euro</option></select></div>
            <div><label className="text-xs font-medium text-gray-700 mb-1 block">Tasa de ITBIS (%)</label><input type="number" value={formData.taxRate} onChange={e => setFormData(p => ({ ...p, taxRate: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" min="0" max="100" step="0.01" /></div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
            <Percent size={16} className="text-amber-600 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-800">La tasa de ITBIS actual en Republica Dominicana es del 18%. Este valor se aplicara a todas las ventas automaticamente.</p>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button onClick={handleSave} disabled={updateBusiness.isPending} className="flex items-center gap-2 px-6 py-2.5 bg-[#E87040] text-white rounded-lg hover:bg-[#d56338] transition-colors text-sm font-medium disabled:opacity-50">
          {saved ? <><Check size={16} /> Guardado!</> : <><Save size={16} /> {updateBusiness.isPending ? "Guardando..." : "Guardar Cambios"}</>}
        </button>
      </div>
    </div>
  );
}
