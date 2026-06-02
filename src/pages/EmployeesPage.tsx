import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { ArrowLeft, User, Clock, DollarSign, AlertCircle, X, Users } from "lucide-react";

export default function EmployeesPage() {
  const navigate = useNavigate();
  const businessId = 1;
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const { data: employees, isLoading } = trpc.employee.list.useQuery({ businessId });

  const roles: Record<string, string> = { admin: "Administrador", manager: "Gerente", cashier: "Cajero", employee: "Empleado" };
  const roleColors: Record<string, string> = {
    admin: "bg-purple-50 text-purple-700", manager: "bg-blue-50 text-blue-700",
    cashier: "bg-emerald-50 text-emerald-700", employee: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Empleados</h1>
            <p className="text-sm text-gray-500 mt-1">{employees?.length || 0} empleados registrados</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full text-center py-8 text-gray-400">Cargando...</div>
        ) : employees?.length === 0 ? (
          <div className="col-span-full text-center py-8 text-gray-400">No hay empleados registrados</div>
        ) : employees?.map(emp => (
          <div key={emp.id} onClick={() => setSelectedEmployee(emp)} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#E87040]/10 flex items-center justify-center text-[#E87040] font-semibold">
                {emp.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 text-sm truncate">{emp.name}</h3>
                <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${roleColors[emp.role] || roleColors.employee}`}>{roles[emp.role] || emp.role}</span>
              </div>
              <div className={`w-2.5 h-2.5 rounded-full ${emp.isActive ? "bg-emerald-500" : "bg-gray-300"}`} />
            </div>
            <div className="mt-3 pt-3 border-t border-gray-50 grid grid-cols-2 gap-2 text-xs">
              {emp.phone && <div className="text-gray-500">{emp.phone}</div>}
              {emp.email && <div className="text-gray-500 truncate">{emp.email}</div>}
              {parseFloat(emp.salary || "0") > 0 && <div className="text-gray-700 font-medium">RD$ {parseFloat(emp.salary).toFixed(2)}/mes</div>}
              {parseFloat(emp.hourlyRate || "0") > 0 && <div className="text-gray-700 font-medium">RD$ {parseFloat(emp.hourlyRate).toFixed(2)}/hr</div>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button onClick={() => navigate("/clock")} className="bg-white rounded-xl border border-gray-100 p-5 text-left hover:shadow-md transition-shadow group">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
            <Clock size={20} />
          </div>
          <h3 className="font-semibold text-gray-900">Reloj Checador</h3>
          <p className="text-sm text-gray-500 mt-1">Entrada y salida de empleados</p>
        </button>
      </div>

      {selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Detalle del Empleado</h2>
              <button onClick={() => setSelectedEmployee(null)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"><X size={18} className="text-gray-500" /></button>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#E87040]/10 flex items-center justify-center text-[#E87040] font-bold text-xl">
                  {selectedEmployee.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-lg">{selectedEmployee.name}</h3>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[selectedEmployee.role] || roleColors.employee}`}>{roles[selectedEmployee.role] || selectedEmployee.role}</span>
                  <p className="text-xs text-gray-500 mt-1">{selectedEmployee.isActive ? "Activo" : "Inactivo"}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {selectedEmployee.phone && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Telefono</div><div className="font-medium text-gray-900">{selectedEmployee.phone}</div></div>}
                {selectedEmployee.email && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Email</div><div className="font-medium text-gray-900">{selectedEmployee.email}</div></div>}
                {parseFloat(selectedEmployee.salary || "0") > 0 && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Salario Mensual</div><div className="font-bold text-gray-900">RD$ {parseFloat(selectedEmployee.salary).toFixed(2)}</div></div>}
                {parseFloat(selectedEmployee.hourlyRate || "0") > 0 && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Tarifa por Hora</div><div className="font-bold text-gray-900">RD$ {parseFloat(selectedEmployee.hourlyRate).toFixed(2)}</div></div>}
                {parseFloat(selectedEmployee.commissionRate || "0") > 0 && <div className="bg-gray-50 rounded-lg p-3"><div className="text-gray-500 text-xs">Comision</div><div className="font-bold text-gray-900">{parseFloat(selectedEmployee.commissionRate).toFixed(0)}%</div></div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
