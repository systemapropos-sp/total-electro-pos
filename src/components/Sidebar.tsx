import { useLocation, useNavigate } from "react-router";
import { LayoutDashboard, ShoppingCart, Users, Package, UserCircle, Receipt, Truck, Settings, BarChart3, Clock } from "lucide-react";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard }, { path: "/pos", label: "Venta POS", icon: ShoppingCart },
  { path: "/orders", label: "Ordenes", icon: Receipt }, { path: "/customers", label: "Clientes", icon: Users },
  { path: "/inventory", label: "Inventario", icon: Package }, { path: "/employees", label: "Empleados", icon: UserCircle },
  { path: "/suppliers", label: "Proveedores", icon: Truck }, { path: "/reports", label: "Reportes", icon: BarChart3 },
  { path: "/settings", label: "Configuracion", icon: Settings },
];
export default function Sidebar() {
  const location = useLocation(); const navigate = useNavigate();
  return (
    <aside className="w-16 bg-white border-r border-[#E8E4E0] flex flex-col items-center py-4 fixed left-0 top-[52px] bottom-0 z-40">
      <nav className="flex flex-col gap-1 w-full">
        {navItems.map((item) => { const Icon = item.icon; const isActive = location.pathname === item.path;
          return (<button key={item.path} onClick={() => navigate(item.path)} title={item.label}
            className={`relative flex flex-col items-center justify-center py-2.5 px-1 mx-1.5 rounded-xl transition-all ${isActive ? "bg-[#FFF5F0] text-[#E87040]" : "text-[#9B9590] hover:text-[#6B6560] hover:bg-[#F8F6F3]"}`}>
            <Icon className="w-5 h-5" /><span className="text-[9px] font-medium mt-0.5 leading-tight text-center">{item.label}</span>
            {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#E87040] rounded-r-full" />}
          </button>);
        })}
      </nav>
      <div className="mt-auto">
        <button onClick={() => navigate("/clock")} title="Fichaje"
          className={`relative flex flex-col items-center justify-center py-2.5 px-1 mx-1.5 rounded-xl transition-all ${location.pathname === "/clock" ? "bg-[#FFF5F0] text-[#E87040]" : "text-[#9B9590] hover:text-[#6B6560] hover:bg-[#F8F6F3]"}`}>
          <Clock className="w-5 h-5" /><span className="text-[9px] font-medium mt-0.5">Fichaje</span>
        </button>
      </div>
    </aside>
  );
}
