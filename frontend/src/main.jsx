import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import App from "./App"
import IndexRoute, { loader as indexLoader } from "./routes/IndexRoute"
import LoginRoute, { action as loginAction, loader as loginLoader } from "./routes/LoginRoute"
import RegisterRoute, { action as registerAction } from "./routes/RegisterRoute"
import TimeRoute, { loader as timeLoader, action as timeAction } from "./routes/TimeRoute"
import TimeEditRoute, { loader as timeEditLoader } from "./routes/TimeEditRoute"
import ProfileRoute, { loader as profileLoader } from "./routes/ProfileRoute"
import EditProfileRoute, { loader as editProfileLoader, action as editProfileAction } from "./routes/EditProfileRoute"
import DashboardRoute, { loader as dashboardLoader } from "./routes/DashboardRoute"
import CoachRegisterRoute, { action as coachRegisterAction, loader as coachRegisterLoader } from "./routes/CoachRegisterRoute"
import "./index.css"
import GradebookRoute from "./routes/GradebookRoute"
import GradebookInsertRoute from "./routes/GradebookInsertRoute"
import AddScoreRoute from "./routes/AddScoreRoute"
import StudentTimeRoute from "./routes/StudentTimeRoute"
import MapRoute from "./routes/MapRoute"


const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                index: true,
                element: <IndexRoute />,
                loader: indexLoader,
                errorElement: <IndexRoute.ErrorBoundary />,
            },
            {
                path: "login",
                element: <LoginRoute />,
                action: loginAction,
                loader: loginLoader,
                errorElement: <LoginRoute.ErrorBoundary />,
            },
            {
                path: "register",
                element: <RegisterRoute />,
                action: registerAction,
                errorElement: <RegisterRoute.ErrorBoundary />,
            },
            {
                path: "dashboard",
                element: <DashboardRoute />,
                loader: dashboardLoader,
                errorElement: <DashboardRoute.ErrorBoundary />,
            },
            {
                path: "coach-register",
                element: <CoachRegisterRoute />,
                action: coachRegisterAction,
                loader: coachRegisterLoader,
                errorElement: <CoachRegisterRoute.ErrorBoundary />,
            },
            {
                path: "time",
                element: <TimeRoute />,
                loader: timeLoader,
                action: timeAction,
                errorElement: <TimeRoute.ErrorBoundary />,
            },
            {
                path: "time/student/:studentId",
                element: <StudentTimeRoute />,
                loader: StudentTimeRoute.loader,
                errorElement: <StudentTimeRoute.ErrorBoundary />,
            },
            {
                path: "time/:timeId/edit",
                element: <TimeEditRoute />,
                loader: timeEditLoader,
                action: timeAction,
                errorElement: <TimeEditRoute.ErrorBoundary />,
            },
            {
                path: "profile",
                element: <ProfileRoute />,
                loader: profileLoader,
                errorElement: <ProfileRoute.ErrorBoundary />,
            },
            {
                path: "editprofile",
                element: <EditProfileRoute />,
                loader: editProfileLoader,
                action: editProfileAction,
                errorElement: <EditProfileRoute.ErrorBoundary />,
            },
            {
                path: "grades/student/:studentId",
                element: <GradebookRoute />,
                loader: GradebookRoute.loader,
                errorElement: <GradebookRoute.ErrorBoundary />,
            },            {
                path: "gradeInsert",
                element: <GradebookInsertRoute />,
                action: GradebookInsertRoute.action,
                errorElement: <GradebookInsertRoute.ErrorBoundary />,
            },            {                path: "grades/:subject/add-score",
                element: <AddScoreRoute />,
                action: AddScoreRoute.action,
                errorElement: <AddScoreRoute.ErrorBoundary />,
            },
            {
                path: "map",
                element: <MapRoute />,
                loader: MapRoute.loader,
                errorElement: <div>Fehler beim Laden der Karte</div>,
            },
            
        ],
    },
])

const root = createRoot(document.getElementById("root"))
root.render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>
)
