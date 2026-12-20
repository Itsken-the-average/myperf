// All the pages and who can open them.
import { Navigate, Route, Routes } from "react-router-dom";
import type { Role } from "./data/types";
import { useStore } from "./store/Store";
import { Layout, homeOf } from "./components/Layout";
import Login from "./pages/Login";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import OhrmDashboard from "./pages/ohrm/Dashboard";
import Templates from "./pages/ohrm/Templates";
import Deadlines from "./pages/ohrm/Deadlines";
import Submissions from "./pages/ohrm/Submissions";
import Reports from "./pages/ohrm/Reports";
import AppealsLog from "./pages/ohrm/AppealsLog";
import AddAccount from "./pages/ohrm/AddAccount";
import Apcr from "./pages/ome/Apcr";
import AssignApcr from "./pages/ome/AssignApcr";
import Review from "./pages/ome/Review";
import OfficeOpcr from "./pages/head/OfficeOpcr";
import Monitoring from "./pages/head/Monitoring";
import GradeIpcrs from "./pages/head/GradeIpcrs";
import SubmitOpcr from "./pages/head/SubmitOpcr";
import Appeals from "./pages/head/Appeals";
import DepartmentTasks from "./pages/chair/DepartmentTasks";
import MyIpcr from "./pages/employee/MyIpcr";
import GradedIpcr from "./pages/employee/GradedIpcr";
import GradeOpcrs from "./pages/ovc/GradeOpcrs";

function Guard({ role }: { role: Role }) {
  const { user } = useStore();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homeOf(user.role)} replace />;
  return <Layout />;
}

function Home() {
  const { user } = useStore();
  return <Navigate to={user ? homeOf(user.role) : "/login"} replace />;
}

function RoleNotifications() {
  return <Notifications />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      <Route path="/ohrm" element={<Guard role="ohrm" />}>
        <Route path="dashboard" element={<OhrmDashboard />} />
        <Route path="templates" element={<Templates />} />
        <Route path="deadlines" element={<Deadlines />} />
        <Route path="submissions" element={<Submissions />} />
        <Route path="reports" element={<Reports />} />
        <Route path="appeals" element={<AppealsLog />} />
        <Route path="accounts" element={<AddAccount />} />
        <Route path="notifications" element={<RoleNotifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/ome" element={<Guard role="ome" />}>
        <Route path="apcr" element={<Apcr />} />
        <Route path="assign" element={<AssignApcr />} />
        <Route path="divisions" element={<Navigate to="/ome/assign" replace />} />
        <Route path="review" element={<Review />} />
        <Route path="notifications" element={<RoleNotifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {(["dean", "head"] as const).map((r) => (
        <Route key={r} path={`/${r}`} element={<Guard role={r} />}>
          <Route path="office-opcr" element={<OfficeOpcr />} />
          <Route path="monitoring" element={<Monitoring />} />
          <Route path="grade" element={<GradeIpcrs />} />
          <Route path="submit-opcr" element={<SubmitOpcr />} />
          <Route path="appeals" element={<Appeals />} />
          <Route path="notifications" element={<RoleNotifications />} />
        <Route path="profile" element={<Profile />} />
        </Route>
      ))}

      <Route path="/chair" element={<Guard role="chair" />}>
        <Route path="tasks" element={<DepartmentTasks />} />
        <Route path="monitoring" element={<Monitoring />} />
        <Route path="my-ipcr" element={<MyIpcr />} />
        <Route path="notifications" element={<RoleNotifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/employee" element={<Guard role="employee" />}>
        <Route path="my-ipcr" element={<MyIpcr />} />
        <Route path="graded" element={<GradedIpcr />} />
        <Route path="notifications" element={<RoleNotifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {(["ovcaa"] as const).map((r) => (
        <Route key={r} path={`/${r}`} element={<Guard role={r} />}>
          <Route path="grade" element={<GradeOpcrs />} />
          <Route path="appeals" element={<Appeals />} />
          <Route path="notifications" element={<RoleNotifications />} />
        <Route path="profile" element={<Profile />} />
        </Route>
      ))}

      <Route path="*" element={<Home />} />
    </Routes>
  );
}
