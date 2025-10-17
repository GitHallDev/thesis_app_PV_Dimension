export const all_routes = {
  // Accueil
  Home: "/accueil",

  // dashbord routes
  dashboard: "/dashboard",

  //Map routes
  map: "/location",

  // auth routes
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  recoverPassword: "/recover-password",

  // pages routes
  error404: "/error-404",
  error500: "/error-500",

  //settings routes
  profileSetting: "/profile",

  // application routes
  fileManager: "/file-manager",

  // project Manager
  manageProject: "/project-management",
  dimensionProject: "/dimension-project",
  configurationResult: "/configurations/:id_project/:id_config/results",

  // component Manager
  manageCellPV: "/cellPv-management",
  manageInverter: "/inverter-management",
  manageRegulator: "/regulator-management",
  manageBatterie: "/batterie-management",

  // admin routes
  manageUser: "/user-management",

  // components
  spinner:"/spinner"
};
