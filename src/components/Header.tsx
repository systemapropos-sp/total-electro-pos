import { useState } from "react";
import { Bell, ChevronDown, Globe, Wifi, Search } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface HeaderProps { onSearchClick: () => void; }
export default function Header({ onSearchClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const today = new Date().toLocaleDateString("es-ES", { year: "numeric", month: "short", day: "numeric" });
  return (
    <header className="h-[52px] bg-white border-b border-[#E8E4E0] flex items-center justify-between px-5 fixed top-0 left-0 right-0 z-50">
      <div className="flex items-center">
        <div className="w-8 h-8 rounded-full bg-[#FFF5F0] flex items-center justify-center mr-2.5"><span className="text-[#E87040] text-sm font-bold">T</span></div>
        <span className="text-lg font-bold text-[#1A1A1A] tracking-tight">Total<span className="text-[#E87040]">.</span></span>
        <div className="w-px h-7 bg-[#E8E4E0] mx-4" /><span className="text-[13px] text-[#6B6560]">{today}</span>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 bg-[#F5F3F0] rounded-lg px-3.5 py-1.5 flex items-center">
        <Globe className="w-3.5 h-3.5 text-[#6B6560] mr-1.5" />
        <span className="text-xs font-medium text-[#6B6560]">Sucursal Principal — POS #1</span>
        <ChevronDown className="w-3 h-3 text-[#9B9590] ml-1" />
      </div>
      <div className="flex items-center">
        <div className="flex items-center mr-4"><Wifi className="w-3 h-3 text-[#4CAF50] mr-1.5" /><span className="text-xs font-medium text-[#4CAF50]">Online</span></div>
        <button onClick={onSearchClick} className="mr-4 p-1.5 rounded-lg hover:bg-[#F5F3F0] transition-colors" title="Buscar (Ctrl+K)"><Search className="w-[18px] h-[18px] text-[#6B6560]" /></button>
        <div className="relative mr-4"><Bell className="w-[18px] h-[18px] text-[#6B6560]" /><span className="absolute -top-1 -right-1 w-[18px] h-[18px] bg-[#E53935] rounded-full flex items-center justify-center text-[10px] font-semibold text-white">3</span></div>
        <div className="w-px h-7 bg-[#E8E4E0] mx-3" />
        <div className="relative">
          <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-[#E87040] flex items-center justify-center"><span className="text-xs font-semibold text-white">{user?.name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "JD"}</span></div>
            <span className="text-[13px] font-medium text-[#1A1A1A] ml-2">{user?.name || "Demo"}</span>
            <ChevronDown className="w-3 h-3 text-[#9B9590] ml-1" />
          </button>
          {showUserMenu && (
            <div className="absolute right-0 top-10 bg-white rounded-xl shadow-lg border border-[#E8E4E0] py-2 min-w-[160px] z-50">
              <button onClick={() => logout()} className="w-full text-left px-4 py-2 text-sm text-[#E53935] hover:bg-[#FFF0F0]">Cerrar Sesion</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
