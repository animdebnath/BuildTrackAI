
import MainLayout from "./layouts/MainLayout";

import Landing from "./pages/Landing";
import Inventory from "./pages/Inventory";
// Authentication
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";

// Main Pages
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import Tasks from "./pages/Tasks";
import TaskDetails from "./pages/TaskDetails";
import Sites from "./pages/Sites";
import Materials from "./pages/Materials";
import MaterialRequests from "./pages/MaterialRequests";
import DailyProgress from "./pages/DailyProgress";
import SiteIssues from "./pages/SiteIssues";
import TeamMembers from "./pages/TeamMembers";
import Expenses from "./pages/Expenses";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router-dom";

function ProtectedRoute() {
    const token = localStorage.getItem("buildtrack_token");

    return token ? <Outlet /> : <Navigate to="/login" replace />;
}

function App() {
    return (
        <BrowserRouter>
        <Routes>

        {/* Public Pages */ }
        < Route path = "/" element = {< Landing />} />
            < Route path = "/login" element = {< Login />} />
                < Route path = "/register" element = {< Register />} />
                    < Route
path = "/forgot-password"
element = {< ForgotPassword />}
                />

{/* Protected Pages */ }
<Route element={ <ProtectedRoute /> }>
    <Route element={ <MainLayout /> }>

        <Route path="/dashboard" element = {< Dashboard />} />

            < Route path = "/projects" element = {< Projects />} />
                < Route
path = "/projects/:id"
element = {< ProjectDetails />}
                        />

    < Route path = "/tasks" element = {< Tasks />} />
        < Route
path = "/tasks/:id"
element = {< TaskDetails />}
                        />

    < Route path = "/sites" element = {< Sites />} />

        < Route path = "/materials" element = {< Materials />} />

            < Route
path = "/material-requests"
element = {< MaterialRequests />}
                        />

    < Route
path = "/daily-progress"
element = {< DailyProgress />}
                        />

    < Route
path = "/site-issues"
element = {< SiteIssues />}
                        />

    < Route path = "/team" element = {< TeamMembers />} />

        < Route path = "/expenses" element = {< Expenses />} />

            < Route path = "/analytics" element = {< Analytics />} />

                < Route path = "/settings" element = {< Settings />} />

                    </Route>
                    </Route>

{/* Unknown Route */ }
<Route path="*" element = {< Navigate to = "/" replace />} />

    </Routes>
    </BrowserRouter>
    );
}

export default App;
