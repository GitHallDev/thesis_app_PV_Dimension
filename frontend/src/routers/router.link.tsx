import { Route } from "react-router";
import { all_routes } from "./all_routes";

// auth elements
import LoginPage from "@/auth/Login";
import Register from "@/auth/Register";
import ForgotPasssword from "@/auth/ForgotPassword";
import RecoverPassword from "@/auth/RecoverPassword";

// map element
import Map from "@/location/map";
import Profil from "@/auth/Profil";
import App from "@/App";
import DimensionProject from "@/projects/dimensionProject";
import CellPVComponentManagePage from "@/components_manage/cellPVComponent";
import Dashboard from "@/dashboard";
import InverterComponentManagePage from "@/components_manage/inverterComponent";
import RegulatorComponentManagePage from "@/components_manage/regulatorComponent";
import ProjectManagePage from "@/projects";
import BatterieComponentManagePage from "@/components_manage/batterieComponent";
import NotFound from "@/core/common/404_page";
import UserManager from "@/admin Interface/userManager";
import DimensionResultPage from "@/dimensionning/pageDimensionResult";
import SolarSystemSpinner from "@/core/common/loader";

const routes = all_routes;

export const publicRoutes = [
  { path: "/", element: <App />, route: Route, permissions: [] },
  { path: routes.Home, element: <App />, route: Route, permissions: [] },
  { path: routes.login, element: <LoginPage />, route: Route, permissions: [] },
  {
    path: routes.register,
    element: <Register />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.forgotPassword,
    element: <ForgotPasssword />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.recoverPassword,
    element: <RecoverPassword />,
    route: Route,
    permissions: [],
  },

];

export const privateRoutes = [
  {
    path: routes.dashboard,
    element: <Dashboard />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.map,
    element: <Map />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.profileSetting,
    element: <Profil />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.manageCellPV,
    element: <CellPVComponentManagePage />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.manageInverter,
    element: <InverterComponentManagePage />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.manageRegulator,
    element: <RegulatorComponentManagePage />,
    route: Route,
    permissions: [],
  },{
    path:routes.dimensionProject,
    element:<DimensionProject />,
    route:Route,
    permissions:[],
  },
  {
    path:routes.configurationResult,
    element: <DimensionResultPage />,
     route:Route,
    permissions:[],
  },
  {
    path: routes.manageProject,
    element: <ProjectManagePage />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.manageBatterie,
    element: <BatterieComponentManagePage />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.manageUser,
    element: <UserManager />,
    route: Route,
    permissions: [],
  },
  {
    path: routes.spinner,
    element: <SolarSystemSpinner />,
    route: Route,
    permissions: [],
  }
];
