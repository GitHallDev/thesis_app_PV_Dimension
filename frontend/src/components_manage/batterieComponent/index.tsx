"use client";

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
import { type TableData, filterConfigs } from "./columns";
import { useLazyGetAllBatterieComponentByOwnerQuery } from "@/redux/componentsManageApi/batterieComponent/batterieComponentApi";
import { useEffect } from "react";
import { BatterieDataTable } from "./batterie_table";
import AddBatterieModal from "./add_batterie_modal";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { all_routes } from "@/routers/all_routes";
import { useNavigate } from "react-router";

export default function BatterieComponentManagePage() {
  const routes = all_routes;
  const navigate = useNavigate();

  const batterieItems = useSelector(
    (state: any) => state.batterieComponent?.items
  );
  const [getAllBatterieComponentByOwner, { isLoading }] =
    useLazyGetAllBatterieComponentByOwnerQuery();

  const fetchData = async () => {
    try {
      const response = await getAllBatterieComponentByOwner(
        undefined,
        true
      ).unwrap();
    } catch (error) {
      console.log("erreur:get all batteries by owner ", error);
      if (error) {
        const error_custom: any = error;
        toast.error(
          error_custom?.data?.message ||
            "Erreur lors de la récupération des batteries"
        );
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

//   useEffect(() => {
//     console.log("my data inside store: ", batterieItems);
//   });

  return (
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
                <BreadcrumbPage>Composant Batterie</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>
      <div className="container mx-auto py-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Gestionnaire de Batteries
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">
            Gérez votre base de données de batteries
          </p>
          <AddBatterieModal />
        </div>

        <BatterieDataTable
          data={batterieItems}
          filterConfigs={filterConfigs}
          isLoading={isLoading}
        />
      </div>
    </>
  );
}
