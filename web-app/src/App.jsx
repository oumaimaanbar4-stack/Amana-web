
import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "./components/AdminLayout";

import OrdersDashboard from "./pages/OrdersDashboard";
import OrderDetails from "./pages/OrderDetails";
import LiveProofsDashboard from "./pages/LiveProofsDashboard";
import ClientQrVerify from "./pages/ClientQrVerify";
import AddColis from "./pages/AddColis";
import FacteursPage from "./pages/FacteursPage";

export default function App() {
  // Temporary development admin account
  const [currentUser, setCurrentUser] = useState({
    nom: "Admin",
    role: "admin",
  });

  const handleLogout = () => {
    
    setCurrentUser({
      nom: "Admin",
      role: "admin",
    });
  };

  return (
    <BrowserRouter>
      <AdminLayout
        user={currentUser}
        onLogout={handleLogout}
      >
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/orders" replace />}
          />

          <Route
            path="/orders"
            element={<OrdersDashboard />}
          />

          <Route
            path="/orders/:colisId"
            element={<OrderDetails />}
          />

          <Route
            path="/preuves"
            element={<LiveProofsDashboard />}
          />

          <Route
            path="/colis/:colisId"
            element={<ClientQrVerify />}
          />

          <Route
            path="/facteurs"
            element={<FacteursPage />}
          />

          <Route
            path="/orders/new"
            element={<AddColis />}
          />

          <Route
            path="*"
            element={<Navigate to="/orders" replace />}
          />
        </Routes>
      </AdminLayout>
    </BrowserRouter>
  );
}
