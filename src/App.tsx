// Routes: the login page, and one screen that opens the prototype for the logged-in role.
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import PrototypeFrame from "./pages/PrototypeFrame";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/app" element={<PrototypeFrame />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
