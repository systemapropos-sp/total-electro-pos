import { useState, useEffect } from "react";
import { trpc } from "@/providers/trpc";
import { useNavigate } from "react-router";
import { ArrowLeft, Clock, LogIn, LogOut, Timer, Calendar, User } from "lucide-react";

export default function ClockPage() {
  const navigate = useNavigate();
  const businessId = 1;
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [activeSession, setActiveSession] = useState<any>(null);

  const { data: employees } = trpc.employee.list.useQuery({ businessId });
  const { data: timeClockEntries } = trpc.employee.getTimeClock.useQuery({ businessId, userId: selectedUserId || undefined });
  const utils = trpc.useUtils();

  const clockIn = trpc.employee.clockIn.useMutation({
    onSuccess: (data) => { setActiveSession(data); utils.employee.getTimeClock.invalidate(); }
  });
  const clockOut = trpc.employee.clockOut.useMutation({
    onSuccess: () => { setActiveSession(null); setNotes(""); utils.employee.getTimeClock.invalidate(); }
  });

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (timeClockEntries && timeClockEntries.length > 0) {
      const active = timeClockEntries.find((e: any) => !e.clockOut);
      setActiveSession(active || null);
    }
  }, [timeClockEntries]);

  const handleClockIn = () => {
    if (!selectedUserId) return;
    clockIn.mutate({ businessId, userId: selectedUserId, notes: notes || undefined });
  };

  const handleClockOut = () => {
    if (!activeSession) return;
    clockOut.mutate({ id: activeSession.id });
  };

  const selectedEmployee = employees?.find(e => e.id === selectedUserId);

  const formatDuration = (clockIn: Date) => {
    const diff = currentTime.getTime() - new Date(clockIn).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate("/employees")} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reloj Checador</h1>
          <p className="text-sm text-gray-500 mt-1">Control de entrada y salida</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6 text-center">
        <div className="text-5xl font-bold text-gray-900 tracking-wider">
          {currentTime.toLocaleTimeString("es-ES", { hour12: false })}
        </div>
        <div className="text-sm text-gray-500 mt-2">
          {currentTime.toLocaleDateString("es-ES", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <label className="text-xs font-medium text-gray-700 mb-2 block">Seleccionar Empleado</label>
        <select value={selectedUserId || ""} onChange={e => setSelectedUserId(e.target.value ? parseInt(e.target.value) : null)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040] bg-white">
          <option value="">-- Selecciona un empleado --</option>
          {employees?.filter((e: any) => e.isActive).map(e => (
            <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
          ))}
        </select>
      </div>

      {selectedEmployee && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#E87040]/10 flex items-center justify-center text-[#E87040] font-semibold text-lg">
              {selectedEmployee.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">{selectedEmployee.name}</h3>
              <p className="text-xs text-gray-500">{selectedEmployee.role}</p>
            </div>
          </div>

          {activeSession ? (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 inline-block">
                <div className="text-xs text-emerald-600 mb-1 flex items-center gap-1 justify-center"><LogIn size={12} /> Entrada registrada</div>
                <div className="text-lg font-bold text-emerald-800">{new Date(activeSession.clockIn).toLocaleTimeString("es-ES", { hour12: false })}</div>
              </div>
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-xs text-blue-600 mb-1 flex items-center gap-1 justify-center"><Timer size={12} /> Tiempo transcurrido</div>
                <div className="text-3xl font-bold text-blue-800 font-mono">{formatDuration(activeSession.clockIn)}</div>
              </div>
              <button onClick={handleClockOut} disabled={clockOut.isPending} className="w-full max-w-xs py-3 bg-rose-500 text-white rounded-lg font-medium hover:bg-rose-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                <LogOut size={18} /> {clockOut.isPending ? "Procesando..." : "Registrar Salida"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <label className="text-xs font-medium text-gray-700 mb-1 block text-left">Notas (opcional)</label>
                <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ej. Turno de dia, trabajo en campo..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#E87040]/30 focus:border-[#E87040]" />
              </div>
              <button onClick={handleClockIn} disabled={clockIn.isPending} className="w-full max-w-xs py-3 bg-emerald-500 text-white rounded-lg font-medium hover:bg-emerald-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mx-auto">
                <LogIn size={18} /> {clockIn.isPending ? "Procesando..." : "Registrar Entrada"}
              </button>
            </div>
          )}
        </div>
      )}

      {timeClockEntries && timeClockEntries.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><Calendar size={18} /> Historial de Asistencia</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Fecha</th>
                  <th className="text-left px-4 py-3 font-medium">Entrada</th>
                  <th className="text-left px-4 py-3 font-medium">Salida</th>
                  <th className="text-right px-4 py-3 font-medium">Horas</th>
                  <th className="text-left px-4 py-3 font-medium">Notas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {timeClockEntries.slice(0, 20).map((entry: any) => (
                  <tr key={entry.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-gray-700">{new Date(entry.clockIn).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-gray-700">{new Date(entry.clockIn).toLocaleTimeString("es-ES", { hour12: false, hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="px-4 py-3 text-gray-700">{entry.clockOut ? new Date(entry.clockOut).toLocaleTimeString("es-ES", { hour12: false, hour: "2-digit", minute: "2-digit" }) : <span className="text-emerald-600 font-medium text-xs">En turno</span>}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">{entry.totalHours || "-"}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs truncate max-w-[150px]">{entry.notes || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
