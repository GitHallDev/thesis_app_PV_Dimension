"use client";

import { motion} from 'motion/react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { all_routes } from "@/routers/all_routes";
import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  MapPinIcon,
  SettingsIcon,
  FolderKanbanIcon,
  BatteryIcon,
  SunIcon,
  ZapIcon,
} from "lucide-react";
import { useGetAllProjectByOwnerQuery } from "@/redux/projectApi/projectApi";
import { useGetAllCellPvComponentByOwnerQuery } from "@/redux/componentsManageApi/cellPVComponent/cellPVComponentApi";
import { useGetAllInverterComponentByOwnerQuery } from "@/redux/componentsManageApi/inverterComponent/inverterComponentApi";
import { useGetAllRegulatorComponentByOwnerQuery } from "@/redux/componentsManageApi/regulatorComponent/regulatorComponentApi";
import { useGetAllBatterieComponentByOwnerQuery } from "@/redux/componentsManageApi/batterieComponent/batterieComponentApi";

const COLORS = ["#60a5fa", "#34d399", "#fbbf24", "#f87171"];

const Dashboard = () => {
  const navigate = useNavigate();

  const { data: projects, isLoading: isLoadingProjects } =
    useGetAllProjectByOwnerQuery(undefined);
  const { data: modules } = useGetAllCellPvComponentByOwnerQuery(undefined);
  const { data: inverters } = useGetAllInverterComponentByOwnerQuery(undefined);
  const { data: regulators } =
    useGetAllRegulatorComponentByOwnerQuery(undefined);
  const { data: batteries } = useGetAllBatterieComponentByOwnerQuery(undefined);

  const [stats, setStats] = useState({
    totalProjects: 0,
    completedProjects: 0,
    inProgressProjects: 0,
    totalModules: 0,
    totalInverters: 0,
    totalRegulators: 0,
    totalBatteries: 0,
  });

  useEffect(() => {
    if (projects?.data) {
      const completed = projects.data.filter(
        (p: any) => p.status === "Terminé"
      ).length;
      const inProgress = projects.data.filter(
        (p: any) => p.status === "En cours"
      ).length;

      setStats((prev) => ({
        ...prev,
        totalProjects: projects.data.length,
        completedProjects: completed,
        inProgressProjects: inProgress,
      }));
    }

    if (modules?.data)
      setStats((p) => ({ ...p, totalModules: modules.data.length }));
    if (inverters?.data)
      setStats((p) => ({ ...p, totalInverters: inverters.data.length }));
    if (regulators?.data)
      setStats((p) => ({ ...p, totalRegulators: regulators.data.length }));
    if (batteries?.data)
      setStats((p) => ({ ...p, totalBatteries: batteries.data.length }));
  }, [projects, modules, inverters, regulators, batteries]);

  const projectStatusData = [
    { name: "Complétés", value: stats.completedProjects },
    { name: "En cours", value: stats.inProgressProjects },
  ];

  const componentsData = [
    { name: "Modules PV", value: stats.totalModules },
    { name: "Onduleurs", value: stats.totalInverters },
    { name: "Régulateurs", value: stats.totalRegulators },
    { name: "Batteries", value: stats.totalBatteries },
  ];

  const quickActions = [
    {
      name: "Nouveau Projet",
      route: all_routes.manageProject,
      icon: FolderKanbanIcon,
      color: "from-blue-100 to-blue-200",
    },
    {
      name: "Localisation",
      route: all_routes.map,
      icon: MapPinIcon,
      color: "from-amber-100 to-amber-200",
    },
    {
      name: "Composants",
      route: all_routes.manageCellPV,
      icon: SettingsIcon,
      color: "from-purple-100 to-purple-200",
    },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* HEADER */}
      <header className="flex h-16 items-center border-b">
        <div className="flex items-center gap-3 px-6">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage className="text-lg font-semibold">
                  Tableau de Bord
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      {/* MAIN */}
      <div className="flex-1 overflow-auto p-6 space-y-8">
        {/* STATS */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Projets Totaux",
              value: stats.totalProjects,
              icon: FolderKanbanIcon,
            },
            { title: "Modules PV", value: stats.totalModules, icon: SunIcon },
            { title: "Onduleurs", value: stats.totalInverters, icon: ZapIcon },
            {
              title: "Batteries",
              value: stats.totalBatteries,
              icon: BatteryIcon,
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="hover:shadow-md transition-all duration-300 ">
                <CardHeader className="flex flex-row items-center justify-between pb-1">
                  <CardTitle className="text-sm font-medium">
                    {item.title}
                  </CardTitle>
                  <item.icon className="w-6 h-6 text-slate-500" />
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{item.value}</p>
                  <p className="text-xs text-muted-foreground">
                    Données actuelles
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* CHARTS */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>État des Projets</CardTitle>
              <CardDescription>
                Répartition des projets par statut
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={projectStatusData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {projectStatusData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Inventaire des Composants</CardTitle>
              <CardDescription>
                Répartition des différents composants
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={componentsData}>
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="value">
                    {componentsData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* QUICK ACTIONS */}
        <Card>
          <CardHeader>
            <CardTitle>Actions Rapides</CardTitle>
            <CardDescription>
              Accédez rapidement aux fonctions principales
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {quickActions.map((action, i) => {
                const Icon = action.icon;
                return (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    className="transition-transform"
                  >
                    <Button
                      variant="outline"
                      className={`w-full h-36 flex flex-col items-center justify-center rounded-2xl shadow-sm bg-gradient-to-br ${action.color} text-slate-800 hover:cursor-pointer hover:text-slate-900` }
                      onClick={() => navigate(action.route)}
                    >
                      <Icon className="w-10 h-10 mb-2" />
                      <span className="font-medium">{action.name}</span>
                    </Button>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
