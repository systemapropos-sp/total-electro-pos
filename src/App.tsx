import { Routes, Route } from "react-router"
import Login from "./pages/Login"
import NotFound from "./pages/NotFound"
import DashboardPage from "./pages/DashboardPage"
import PosPage from "./pages/PosPage"
import OrdersPage from "./pages/OrdersPage"
import CustomersPage from "./pages/CustomersPage"
import InventoryPage from "./pages/InventoryPage"
import EmployeesPage from "./pages/EmployeesPage"
import SuppliersPage from "./pages/SuppliersPage"
import ReportsPage from "./pages/ReportsPage"
import SettingsPage from "./pages/SettingsPage"
import ClockPage from "./pages/ClockPage"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/pos" element={<PosPage />} />
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/customers" element={<CustomersPage />} />
      <Route path="/inventory" element={<InventoryPage />} />
      <Route path="/employees" element={<EmployeesPage />} />
      <Route path="/suppliers" element={<SuppliersPage />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/clock" element={<ClockPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
