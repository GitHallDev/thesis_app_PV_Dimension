import React, { useEffect, useState } from "react";
import { BorderTrail } from "@/components/motion-primitives/border-trail";
import { Button } from "@/components/ui/button";
import { CreateConfigurationSheet } from "./create_configuration_sheet";
import { EditConfigurationSheet } from "./edit_configuration_sheet";
import {
  useArchiveConfigurationMutation,
  useDuplicateConfigurationMutation,
  // useLockConfigurationMutation,
  type Configuration,
} from "@/redux/configurationApi/configurationApi";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Edit,
  MapPin,
  Settings2,
  Lock,
  Copy,
  Archive,
  Plus,
  MoreVertical,
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetProjectQuery,
  useUpdateProjectStatusMutation,
} from "@/redux/projectApi/projectApi";
import { Link, useNavigate } from "react-router-dom";
import { type TableData } from "./columns";
import { api_path } from "@/environement";
import { useGetConfigurationsByProjectQuery } from "@/redux/configurationApi/configurationApi";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { all_routes } from "@/routers/all_routes";
import ChangeProjectStatusModal from "./change_project_status_modal";

interface ProjectDetailsProps {
  projectId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const ProjectDetailsSheet: React.FC<ProjectDetailsProps> = ({
  projectId,
  open,
  setOpen,
}) => {
  const navigate = useNavigate();
  const routes = all_routes;

  const {
    data: project,
    isLoading: isLoadingProject,
    error: projectError,
  } = useGetProjectQuery(projectId, { skip: !open });


  const {
    data: configurations,
    isLoading: isLoadingConfigs,
    error: configsError,
  } = useGetConfigurationsByProjectQuery(projectId, { skip: !open });

  const [isCreateConfigOpen, setIsCreateConfigOpen] = useState(false);
  const [isEditConfigOpen, setIsEditConfigOpen] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<Configuration | null>(
    null
  );

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen && projectError) {
      toast.error("Erreur lors du chargement des détails du projet");
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Non défini";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  //  const router = useRouter();
  const [openEditSheet, setOpenEditSheet] = useState(false);
  const [archiveConfiguration] = useArchiveConfigurationMutation();
  const [duplicateConfiguration] = useDuplicateConfigurationMutation();
  // const [lockConfiguration] = useLockConfigurationMutation();
  const [changeStatusOpen, setChangeStatusOpen] = useState(false);


  const handleArchiveConfig = async (id_config: string) => {
    if (!configurations) return;

    try {
      await archiveConfiguration(id_config).unwrap();
      toast.success("Configuration archivée avec succès");
      // setOpen(false);
    } catch (error) {
      if (error) {
        const error_custom: any = error;
        toast.error(
          error_custom?.data?.message ||
            error_custom?.data?.error ||
            "Une erreur est survenue lors de l'archivage d'une configuration"
        );
      }
    }
  };

  const handleDuplicateConfig = async (id_config: string) => {
    if (!configurations) return;

    try {
      await duplicateConfiguration(id_config).unwrap();
      toast.success("Configuration dupliquée avec succès");
      // setOpen(false);
    } catch (error) {
      if (error) {
        console.log("Erreur duplication configuration:", error);
        const error_custom: any = error;
        toast.error(
          error_custom?.data?.message ||
            error_custom?.data?.error ||
            "Une erreur est survenue lors de la duplication d'une configuration"
        );
      }
    }
  };

  // const handleLock = async (id_config: string) => {
  //   if (!configurations) return;

  //   try {
  //     await lockConfiguration(id_config).unwrap();
  //     toast.success("Configuration verrouillée avec succès");
  //     setOpen(false);
  //   } catch (error) {
  //     toast.error("Erreur lors du verrouillage de la configuration");
  //     console.error("Erreur verrouillage configuration:", error);
  //   }
  // };

  if (!configurations) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "queued":
        return "bg-yellow-500";
      case "running":
        return "bg-blue-500";
      case "succeeded":
        return "bg-green-500";
      case "failed":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "queued":
        return "En attente";
      case "running":
        return "En cours";
      case "succeeded":
        return "Terminé";
      case "failed":
        return "Échoué";
      default:
        return "Inconnu";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "off-grid":
        return "Hors réseau";
      case "grid-tied":
        return "Connecté au réseau";
      default:
        return "Type inconnu";
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent className="w-full sm:max-w-[900px] flex flex-col">
          <SheetHeader>
            <SheetTitle>Détails du Projet</SheetTitle>
            <SheetDescription>
              Informations détaillées sur le projet.
            </SheetDescription>
          </SheetHeader>

          {isLoadingProject ? (
            <div className="flex-1 flex items-center justify-center">
              <p>Chargement des détails du projet...</p>
            </div>
          ) : projectError ? (
            <div className="flex-1 flex items-center justify-center text-red-500">
              <p>Erreur lors du chargement des détails du projet</p>
            </div>
          ) : project ? (
            <div className="flex-1 overflow-y-auto p-4">
              {/* Image du projet */}
              {project?.data?.profil_url && (
                <div className="mb-6 flex justify-center">
                  <div className="h-48 w-48 rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                    <img
                      src={`${api_path}/uploads/${project.data.profil_url}`}
                      alt={`Image du projet ${project.data.project_name}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              )}

              {/* Informations générales */}
              <Card className="mb-6">
                <CardHeader>
                  <h3 className="text-xl font-semibold flex items-center">
                    <BorderTrail
                      className="bg-linear-to-l from-blue-300 via-orange-500 to-blue-300 animate-pulse blur-xl dark:from-orange-500 dark:via-blue-500 dark:to-blue-700"
                      size={100}
                    />
                    Informations générales
                  </h3>
                  <ChangeProjectStatusModal
                    disabled={project?.data?.status === "Terminé"}
                    projectId={projectId}
                    open={changeStatusOpen}
                    setOpen={setChangeStatusOpen}
                  />
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Nom du projet
                      </Label>
                      <p className="text-base">{project.data?.project_name}</p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Nom du client
                      </Label>
                      <p className="text-base">
                        {project.data?.customer_name || "Non spécifié"}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Statut</Label>
                      <div>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            project.status === "En cours"
                              ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                              : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                          }`}
                        >
                          {project.data?.status}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Date de création
                      </Label>
                      <p className="text-base">
                        {formatDate(project.data?.createdAt)}
                      </p>
                    </div>

                    {/* <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Dernière mise à jour
                    </Label>
                    <p className="text-base">{formatDate(project.updatedAt)}</p>
                  </div> */}
                  </div>
                </CardContent>
              </Card>

              {/* Localisation */}
              <Card className="mb-6">
                <CardHeader>
                  <h3 className="text-xl font-semibold flex items-center">
                    <MapPin className="mr-2 h-5 w-5 text-primary" />
                    Localisation
                  </h3>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Nom du site</Label>
                      <p className="text-base">{project.data?.location_name}</p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Coordonnées</Label>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Longitude
                          </span>
                          <p className="text-sm font-mono truncate">
                            {project.data?.longitude}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Latitude
                          </span>
                          <p className="text-sm font-mono truncate">
                            {project.data?.latitude}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Altitude
                          </span>
                          <p className="text-sm font-mono truncate">
                            {project.data?.hauteur} m
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Lien vers la carte */}
                  <div className="mt-4">
                    <Link
                      to="/map"
                      className="text-sm text-primary hover:underline flex items-center"
                      state={{
                        longitude: project.longitude,
                        latitude: project.latitude,
                      }}
                    >
                      <MapPin className="h-4 w-4 mr-1" />
                      Voir sur la carte
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Configurations */}
              <Card className="mb-6">
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap">
                    <div className="flex items-center">
                      <Settings2 className="mr-2 h-5 w-5 text-primary" />
                      <h3 className="text-xl font-semibold">Configurations</h3>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center cursor-pointer"
                      onClick={() => setIsCreateConfigOpen(true)}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Nouvelle configuration
                    </Button>
                  </div>
                  <CardDescription>
                    Liste des configurations du projet
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingConfigs ? (
                    <div className="flex justify-center py-4">
                      <p>Chargement des configurations...</p>
                    </div>
                  ) : configsError ? (
                    <div className="flex justify-center py-4 text-red-500">
                      <p>Erreur lors du chargement des configurations</p>
                    </div>
                  ) : configurations && configurations.length > 0 ? (
                    <div className="space-y-4">
                      {configurations.map((config: any) => (
                        <div
                          key={config.id}
                          className="flex items-center justify-between p-4 rounded-lg border bg-card text-card-foreground shadow-sm"
                        >
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h4 className="font-medium">{config.name}</h4>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  config.status === "draft"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : config.status === "ready"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {config.status === "draft"
                                  ? "En cours"
                                  : config.status === "archived" && "Archivé"}
                              </span>
                              {config.is_baseline && (
                                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                  Base
                                </span>
                              )}
                            </div>
                            {config.description && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {config.description}
                              </p>
                            )}
                            <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                              <span>Version {config.version}</span>
                              <span>•</span>
                              <span>
                                Créé le {formatDate(config.createdAt)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center">
                            {/* Show buttons directly on larger screens */}
                            <div className="hidden md:flex items-center space-x-2">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="hover:bg-transparent hover:text-primary cursor-pointer"
                                    onClick={() => {
                                      setSelectedConfig(config);
                                      setIsEditConfigOpen(true);
                                    }}
                                    disabled={
                                      project.data?.status === "Terminé" ||
                                      config.status === "archived"
                                    }
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Modifier configuration</p>
                                </TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="hover:bg-transparent hover:text-primary cursor-pointer"
                                    aria-label="Paramètres de configuration"
                                    onClick={() => {
                                      navigate(
                                        `${routes.dimensionProject}?configId=${config.id}`
                                      );
                                    }}
                                  >
                                    <Settings2 className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Paramètres de configuration</p>
                                </TooltipContent>
                              </Tooltip>
                              {/* <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="hover:bg-transparent hover:text-primary cursor-pointer"
                                    disabled={config.locked_at !== null}
                                  >
                                    <Lock className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Verouiller configuration</p>
                                </TooltipContent>
                              </Tooltip> */}
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="hover:bg-transparent hover:text-primary cursor-pointer"
                                    disabled={
                                      project.data?.status === "Terminé"
                                    }
                                    onClick={() => {
                                      setSelectedConfig(config);
                                      handleDuplicateConfig(config.id);
                                    }}
                                  >
                                    <Copy className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Dupliquer configuration</p>
                                </TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="hover:bg-transparent hover:text-destructive cursor-pointer"
                                    disabled={config.status === "archived"}
                                    onClick={() => {
                                      setSelectedConfig(config);
                                      handleArchiveConfig(config.id);
                                    }}
                                  >
                                    <Archive className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Archiver configuration</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>

                            {/* Show dropdown menu on mobile */}
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                asChild
                                className="md:hidden"
                              >
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="cursor-pointer"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedConfig(config);
                                    setIsEditConfigOpen(true);
                                  }}
                                  disabled={
                                    config.locked_at !== null ||
                                    config.status === "archived"
                                  }
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Modifier configuration
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Settings2 className="h-4 w-4 mr-2" />
                                  Paramètres de configuration
                                </DropdownMenuItem>
                                {/* <DropdownMenuItem
                                  disabled={config.locked_at !== null}
                                >
                                  <Lock className="h-4 w-4 mr-2" />
                                  Verouiller configuration
                                </DropdownMenuItem> */}
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedConfig(config);
                                    handleDuplicateConfig(config.id);
                                  }}
                                  disabled={
                                    project.data?.status === "Terminé" ||
                                    config.status === "archived"
                                  }
                                >
                                  <Copy className="h-4 w-4 mr-2" />
                                  Dupliquer configuration
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-destructive"
                                  disabled={config.status === "archived"}
                                  onClick={() => {
                                    setSelectedConfig(config);
                                    handleArchiveConfig(config.id);
                                  }}
                                >
                                  <Archive className="h-4 w-4 mr-2" />
                                  Archiver configuration
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex justify-center py-4 text-muted-foreground">
                      <p>Aucune configuration disponible</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p>Aucune donnée disponible</p>
            </div>
          )}

          <SheetFooter>
            <SheetClose asChild>
              <Button className="border border-gray-300 bg-transparent text-gray-700 hover:text-black hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800 hover:cursor-pointer">
                Fermer
              </Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <CreateConfigurationSheet
        projectId={projectId}
        open={isCreateConfigOpen}
        setOpen={setIsCreateConfigOpen}
      />

      <EditConfigurationSheet
        configuration={selectedConfig}
        open={isEditConfigOpen}
        setOpen={setIsEditConfigOpen}
      />
    </>
  );
};

interface DetailsProjectSheetProps {
  configuration: Configuration | null;
  open: boolean;
  setOpen: (open: boolean) => void;
}
