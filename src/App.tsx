// Routes. Each role sees only its own pages; other addresses show "Page not found".
import type { ReactElement } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./store/AuthContext";
import type { Role } from "./types";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import FacultyOfficeOpcr from "./pages/faculty/FacultyOfficeOpcr";
import MyIpcr from "./pages/faculty/MyIpcr";
import Accomplishments from "./pages/faculty/Accomplishments";
import MyRating from "./pages/faculty/MyRating";
import DeanDashboard from "./pages/dean/DeanDashboard";
import DeanOfficeOpcr from "./pages/dean/DeanOfficeOpcr";
import Cascade, { PrepareIpcr } from "./pages/dean/Cascade";
import Requests from "./pages/dean/Requests";
import Rate, { RateDetail } from "./pages/dean/Rate";
import OhrmDashboard from "./pages/ohrm/OhrmDashboard";
import Templates from "./pages/ohrm/Templates";
import Deadlines from "./pages/ohrm/Deadlines";
import Submissions from "./pages/ohrm/Submissions";
import FlaggedItems from "./pages/ohrm/FlaggedItems";
import OhrmAppeals from "./pages/ohrm/OhrmAppeals";
import Reports from "./pages/ohrm/Reports";
import OmeDashboard from "./pages/ome/OmeDashboard";
import OpcrEntry, { OpcrEditor } from "./pages/ome/OpcrEntry";
import CheckOpcrs, { CheckOpcrDetail } from "./pages/ome/CheckOpcrs";
import OfficeAssessment, { AssessOffice } from "./pages/ome/OfficeAssessment";
import PmtDashboard from "./pages/pmt/PmtDashboard";
import OpcrReview, { OpcrDecision } from "./pages/shared/OpcrReview";
import PmtAppeals from "./pages/pmt/PmtAppeals";
import TopPerformers from "./pages/shared/TopPerformers";
import ChancellorDashboard from "./pages/chancellor/ChancellorDashboard";
import OfficeRatings from "./pages/chancellor/OfficeRatings";

/** Pick the page for the logged-in role at the same address (e.g. /dashboard). */
function ByRole({ pages }: { pages: Partial<Record<Role, ReactElement>> }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return pages[user.role] ?? <NotFound />;
}

function Protected({ children }: { children: ReactElement }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

const r = (path: string, pages: Partial<Record<Role, ReactElement>>) =>
  <Route key={path} path={path} element={<Protected><ByRole pages={pages} /></Protected>} />;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<Login />} />
      {r("/dashboard", { Faculty: <FacultyDashboard />, Dean: <DeanDashboard />, OHRM: <OhrmDashboard />, OME: <OmeDashboard />, PMT: <PmtDashboard />, Chancellor: <ChancellorDashboard /> })}
      {r("/notifications", { Faculty: <Notifications />, Dean: <Notifications />, OHRM: <Notifications />, OME: <Notifications />, PMT: <Notifications />, Chancellor: <Notifications /> })}
      {r("/profile", { Faculty: <Profile />, Dean: <Profile />, OHRM: <Profile />, OME: <Profile />, PMT: <Profile />, Chancellor: <Profile /> })}
      {r("/office-opcr", { Faculty: <FacultyOfficeOpcr />, Dean: <DeanOfficeOpcr /> })}
      {r("/my-ipcr", { Faculty: <MyIpcr /> })}
      {r("/accomplishments", { Faculty: <Accomplishments /> })}
      {r("/my-rating", { Faculty: <MyRating /> })}
      {r("/cascade", { Dean: <Cascade /> })}
      {r("/cascade/:id", { Dean: <PrepareIpcr /> })}
      {r("/requests", { Dean: <Requests /> })}
      {r("/rate", { Dean: <Rate /> })}
      {r("/rate/:id", { Dean: <RateDetail /> })}
      {r("/templates", { OHRM: <Templates /> })}
      {r("/deadlines", { OHRM: <Deadlines /> })}
      {r("/submissions", { OHRM: <Submissions /> })}
      {r("/flagged", { OHRM: <FlaggedItems /> })}
      {r("/appeals", { OHRM: <OhrmAppeals />, PMT: <PmtAppeals /> })}
      {r("/reports", { OHRM: <Reports /> })}
      {r("/opcr-entry", { OME: <OpcrEntry /> })}
      {r("/opcr-entry/:office", { OME: <OpcrEditor /> })}
      {r("/check-opcrs", { OME: <CheckOpcrs /> })}
      {r("/check-opcrs/:office", { OME: <CheckOpcrDetail /> })}
      {r("/office-assessment", { OME: <OfficeAssessment /> })}
      {r("/office-assessment/:office", { OME: <AssessOffice /> })}
      {r("/opcr-review", { PMT: <OpcrReview who="PMT" /> })}
      {r("/opcr-review/:office", { PMT: <OpcrDecision who="PMT" /> })}
      {r("/opcr-approval", { Chancellor: <OpcrReview who="Chancellor" /> })}
      {r("/opcr-approval/:office", { Chancellor: <OpcrDecision who="Chancellor" /> })}
      {r("/office-ratings", { Chancellor: <OfficeRatings /> })}
      {r("/top-performers", { PMT: <TopPerformers who="PMT" />, Chancellor: <TopPerformers who="Chancellor" /> })}
      <Route path="*" element={<Protected><NotFound /></Protected>} />
    </Routes>
  );
}
