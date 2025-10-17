import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../hooks/useAuth";
import { Loader } from "lucide-react";
import NotFoundAnimated from "@/core/common/404_page";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import SolarSystemSpinner from "@/core/common/loader";
import { useLazyGetAllUsersQuery } from "@/redux/userApi/userApi";
import { toast } from "sonner";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { SidebarTrigger } from "@/components/ui/sidebar";

import { Separator } from "@/components/ui/separator";
import { filterConfigs } from "./user_columns";
import { all_routes } from "@/routers/all_routes";
import { UsersDataTable } from "./user_table";

const UserManager = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const routes = all_routes;

  const users = useSelector((state: any) => state.user.items);

  const { isAuthenticated, isLoading, user } = useAuth();

  const [getAllUsers, { isLoading: isLoadingUsers }] =
    useLazyGetAllUsersQuery();

  const fetchData = async () => {
    try {
      await getAllUsers().unwrap();

      //   console.log("users: ", data);
    } catch (error) {
      console.log("erreur:get all users ", error);
      if (error) {
        const error_custom: any = error;
        toast.error(
          error_custom?.data?.message ||
            "Erreur lors de la récupération des utilisateurs"
        );
      }
    }
  };
  useEffect(() => {
    if (!user || user.type !== "admin") return;
    fetchData();
  }, [user]);

  useEffect(() => {
    console.log("users: ", users);
  }, [users]);

  return isLoading ? (
    <div className="flex items-center justify-center h-screen">
      <Loader size={80} color="primary" />
    </div>
  ) : !isAuthenticated ? (
    <NotFoundAnimated />
  ) : user?.type === "admin" ? (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink onClick={() => navigate(routes.dashboard)}>
                  Dashboard App
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>gestionnaire utilisateurs</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>
      <div className="container mx-auto py-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Gestionnaire Utilisateurs
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">
            Gérez votre base de données d'utilisateurs
          </p>
          {/* <AddPvModuleModal /> */}
        </div>

        <UsersDataTable
          data={users}
          filterConfigs={filterConfigs}
          isLoading={isLoadingUsers}
        />
      </div>
    </>
  ) : (
    <NotFoundAnimated />
  );
};

export default UserManager;
