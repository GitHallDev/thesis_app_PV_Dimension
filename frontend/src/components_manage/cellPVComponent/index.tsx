// src/components_manage/cellPVComponent/index.tsx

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
// importation pour le notre tableau
import { type TableData, filterConfigs } from "./columns";
import { useLazyGetAllCellPvComponentByOwnerQuery } from "@/redux/componentsManageApi/cellPVComponent/cellPVComponentApi";
import { useEffect, useState } from "react";

import { PVDataTable } from "./pv_table";
import AddPvModuleModal from "./add_pv_module_modal";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { all_routes } from "@/routers/all_routes";
import { useNavigate } from "react-router";


export default function CellPVComponentManagePage() {
  const routes = all_routes;
  const navigate = useNavigate();

  const cellPVItems = useSelector((state: any) => state.cellPvComponent.items);
  const [getAllCellPvComponentByOwner, { isLoading }] =
    useLazyGetAllCellPvComponentByOwnerQuery();

  const fetchData = async () => {
    try {
      await getAllCellPvComponentByOwner(undefined, true).unwrap();
    } catch (error) {
      console.log("erreur:get all PV Cell by owner ", error);
      if (error) {
        const error_custom: any = error;
        toast.error(
          error_custom?.data?.message ||
            "Erreur lors de la récupération des composants"
        );
      }
    }
  };

  useEffect(() => {
    // getData().then((data) => setData(data));
    fetchData();
  }, []);

  useEffect(() => {
    console.log("my data inside store: ", cellPVItems);
  });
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
                <BreadcrumbPage>Composant Modules PV</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>
      <div className="container mx-auto py-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Gestionnaire de Modules PV
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 mb-8">
            Gérez votre base de données de modules photovoltaïques
          </p>
          <AddPvModuleModal />
        </div>

        <PVDataTable
          data={cellPVItems}
          filterConfigs={filterConfigs}
          isLoading={isLoading}
        />
      </div>
    </>
  );
}
