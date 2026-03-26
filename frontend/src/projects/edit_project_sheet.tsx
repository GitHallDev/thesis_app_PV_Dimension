import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { LocationFeature } from "@/lib/mapbox/utils";
import Map from "@/location/map";
import { type TableData, Shema } from "./columns";
import { ImagePlus, Eye, EyeClosed, MapPin, LocateFixed } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  useGetProjectQuery,
  useUpdateProjectMutation,
  useUploadProjectProfilMutation,
} from "@/redux/projectApi/projectApi";
import { api_path } from "@/environement";
import { setSelectedLocation, setSelectedLocations } from "@/redux/map/mapSlice";

interface EditProjectSheetProps {
  projectId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function EditProjectSheet({ projectId, open, setOpen }: EditProjectSheetProps) {
  const dispatch = useDispatch();
  const selectedLocation = useSelector((state: any) => state.map.selectedLocation);

  const [profilFile, setProfilFile] = useState<File | null>(null);
  const [existingProfile, setExistingProfile] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);

  const { data: project, isLoading: isLoadingProject, error: projectError } =
    useGetProjectQuery(projectId, { skip: !open });
  const [updateProject, { isLoading }] = useUpdateProjectMutation();
  const [uploadProjectProfile] = useUploadProjectProfilMutation();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TableData>({
    resolver: zodResolver(Shema),
    defaultValues: {
      id: projectId as any,
      status: undefined,
      profil_url: undefined,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (projectError) toast.error("Erreur lors du chargement du projet");
    if (project?.data) {
      const p = project.data;
      reset({
        id: p.id,
        project_name: p.project_name,
        customer_name: p.customer_name,
        longitude: p.longitude,
        latitude: p.latitude,
        hauteur: p.hauteur,
        location_name: p.location_name,
        profil_url: p.profil_url,
        status: p.status,
      } as any);
      setExistingProfile(p.profil_url || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project, projectError, open]);

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      toast.error("La géolocalisation n'est pas disponible sur votre appareil");
      return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
      const lng = position.coords.longitude;
      const lat = position.coords.latitude;
      const coordinates: [number, number] = [lng, lat];
      const pseudoFeature = {
        type: "Feature",
        geometry: { type: "Point", coordinates },
        properties: { name: "Ma position actuelle", mapbox_id: "current-location" },
      };
      dispatch(setSelectedLocations([pseudoFeature as LocationFeature]));
      dispatch(setSelectedLocation(pseudoFeature as LocationFeature));
    });
  };

  useEffect(() => {
    if (!selectedLocation || selectedLocation === null) return;
    if (watch("longitude") !== selectedLocation?.geometry?.coordinates[0])
      setValue("longitude", selectedLocation?.geometry?.coordinates[0]);
    if (watch("latitude") !== selectedLocation?.geometry?.coordinates[1])
      setValue("latitude", selectedLocation?.geometry?.coordinates[1]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLocation]);

  useEffect(() => {
    if (isNaN(watch("longitude"))) return;
    const coordinates: [number, number] = [watch("longitude"), watch("latitude")];
    const pseudoFeature = {
      type: "Feature",
      geometry: { type: "Point", coordinates },
      properties: { name: "Ma position actuelle", mapbox_id: "current-location" },
    };
    dispatch(setSelectedLocations([pseudoFeature as LocationFeature]));
    dispatch(setSelectedLocation(pseudoFeature as LocationFeature));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch("longitude")]);

  useEffect(() => {
    if (isNaN(watch("latitude"))) return;
    const coordinates: [number, number] = [watch("longitude"), watch("latitude")];
    const pseudoFeature = {
      type: "Feature",
      geometry: { type: "Point", coordinates },
      properties: { name: "Ma position actuelle", mapbox_id: "current-location" },
    };
    dispatch(setSelectedLocations([pseudoFeature as LocationFeature]));
    dispatch(setSelectedLocation(pseudoFeature as LocationFeature));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch("latitude")]);

  const onSubmit = async (data: TableData) => {
    try {
      let responseProfile;
      if (profilFile) {
        const formData = new FormData();
        formData.append("file", profilFile);
        responseProfile = await uploadProjectProfile(formData).unwrap();
      }

      const payload = {
        ...data,
        id: projectId,
        profil_url: responseProfile?.data ?? existingProfile ?? data.profil_url ?? null,
      } as any;
      console.log("payload: ",payload)
      toast.promise(updateProject(payload).unwrap(), {
        loading: "Modification en cours...",
        error: (error: any) => {
          const error_custom: any = error;
          return (
            error_custom?.data?.message ||
            error_custom?.data?.error ||
            "Erreur lors de la modification du projet"
          );
        },
        success: () => {
          setOpen(false);
          return "Projet modifié avec succès";
        },
      });
    } catch (error) {
      const error_custom: any = error;
      toast.error(
        error_custom?.data?.message ||
          error_custom?.data?.error ||
          "Erreur lors de la modification du projet"
      );
    }
  };

  useEffect(() => {
    if (!open) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="w-full sm:max-w-[900px] flex flex-col">
        <SheetHeader>
          <SheetTitle>Modifier Projet</SheetTitle>
          <SheetDescription>
            Modifiez les détails de votre projet. Cliquez sur enregistrer quand vous serez prêt.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-4" id="edit-project-form">
          {/* Upload Section */}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-lg border-2 border-dashed border-gray-400 dark:border-gray-600 text-gray-600 dark:text-gray-300">
              {profilFile ? (
                ["image/jpeg", "image/png", "image/svg+xml"].includes(profilFile.type) ? (
                  <img src={URL.createObjectURL(profilFile)} alt="Project profile" className="h-full w-full object-cover rounded-lg" />
                ) : (
                  <ImagePlus className="text-gray-400" />
                )
              ) : existingProfile ? (
                <img src={`${api_path}/uploads/${existingProfile}`} alt="Project profile" className="h-full w-full object-cover rounded-lg" />
              ) : (
                <ImagePlus className="text-gray-400" />
              )}
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <label className="cursor-pointer rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
                  Upload
                  <input
                    type="file"
                    className="hidden"
                    accept=".jpg,.jpeg,.png,.svg"
                    onChange={(e) => {
                      const files = (e.target as HTMLInputElement).files;
                      if (files && files.length > 0) setProfilFile(files[0]);
                    }}
                  />
                </label>
                <Link
                  to="#"
                  className="rounded-md bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
                  onClick={() => setProfilFile(null)}
                >
                  Remove
                </Link>
              </div>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Upload image max 4MB, formats JPG, PNG, SVG
              </p>
            </div>
          </div>

          {/* Champs principaux */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 py-4">
            <div className="space-y-2">
              <Label htmlFor="project_name">
                Nom projet <span className="text-red-500">*</span>
              </Label>
              <Input id="project_name" placeholder="ex. Pedri Home's" {...register("project_name")} />
              {errors.project_name && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.project_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer_name">Nom Client </Label>
              <Input id="customer_name" placeholder="ex. M. Pedri Amadou" {...register("customer_name")} />
              {errors.customer_name && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.customer_name.message}</p>
              )}
            </div>
          </div>

          {/* Toggle Map */}
          <div className="flex items-center justify-between py-4">
            <h2>Localisation du site</h2>
            <Button
              variant={showMap ? "outline" : "default"}
              className="border border-primary hover:cursor-pointer hover:scale-110 text-center"
              size="lg"
              onClick={() => setShowMap((prev) => !prev)}
            >
              {showMap ? (
                <>
                  <EyeClosed /> Masquer
                </>
              ) : (
                <>
                  <Eye /> Voir
                </>
              )}{" "}
              la carte
            </Button>
          </div>

          {/* Map */}
          {showMap && (
            <div className="relative mt-4 h-[400px] sm:h-[600px] rounded-md border">
              <Map />
            </div>
          )}

          {/* Localisation infos */}
          <div className="bg-gray-50 bg-opacity-30 border-2 border-gray-500 my-4 p-4 rounded-lg dark:bg-gray-500">
            <div className="text-sm text-blue-300 flex items-center justify-between mb-4 text-center">
              <div className="flex items-center">
                <MapPin className="size-4 mx-2" />
                <strong> Localisation infos</strong>
              </div>
              <div className="bg-primary p-1 hover:cursor-pointer rounded-sm">
                <Link to="#" onClick={handleGeolocation}>
                  <LocateFixed className=" text-white " />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 py-4">
              <div className="space-y-2">
                <Label htmlFor="longitude">
                  Longitude <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="longitude"
                  placeholder="ex. -7.04443"
                  {...register("longitude", { setValueAs: (v) => (v === "" ? undefined : Number(v)) })}
                />
                {errors.longitude && (
                  <p className="text-xs text-red-600 dark:text-red-400">{errors.longitude.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="latitude">
                  Latidude <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="latitude"
                  placeholder="ex. 12.04442"
                  {...register("latitude", { setValueAs: (v) => (v === "" ? undefined : Number(v)) })}
                />
                {errors.latitude && (
                  <p className="text-xs text-red-600 dark:text-red-400">{errors.latitude.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="hauteur">
                  Altitude <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="hauteur"
                  placeholder="ex. 12"
                  {...register("hauteur", { setValueAs: (v) => (v === "" ? undefined : Number(v)) })}
                />
                {errors.hauteur && (
                  <p className="text-xs text-red-600 dark:text-red-400">{errors.hauteur.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>
                Nom localisation <span className="text-red-500">*</span>
              </Label>
              <Input
                type="text"
                placeholder="ex. Bamako Hippodrome 1 Rue 300 Porte 133 "
                className="h-9 text-sm"
                {...register("location_name")}
              />
              {errors.location_name && (
                <p className="text-xs text-red-600 dark:text-red-400">{errors.location_name.message}</p>
              )}
            </div>
          </div>
        </form>

        <SheetFooter className="flex">
          <Button
            type="submit"
            form="edit-project-form"
            className="bg-green-600 hover:bg-green-800 hover:cursor-pointer"
            disabled={isLoading || isLoadingProject}
          >
            {isLoading ? "Modification en cours..." : " Enregistrer les modifications"}
          </Button>
          <SheetClose asChild>
            <Button className="border border-red-500 bg-transparent text-red-500 hover:text-white hover:bg-red-500 hover:cursor-pointer">
              Annuler
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}