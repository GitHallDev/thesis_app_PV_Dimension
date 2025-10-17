import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import {
  useGetPvFieldsQuery,
  useDesignAllocationPvMutation,
  useGetPvArraysQuery,
  useSavePvArraysMutation,
} from "../redux/pvModuleApi/pvModuleApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import InclinationDial from "@/components/inclinationDial";
import OrientationDial from "@/components/orientationDial";
import { useGetAllCellPvComponentByOwnerQuery } from "@/redux/componentsManageApi/cellPVComponent/cellPVComponentApi";
import { useEffect, useState } from "react";
import { Item } from "@radix-ui/react-dropdown-menu";

const pvArraySchema = z.object({
  array_name: z.string().min(1, "Le nom du champ est requis"),
  tilt_deg: z
    .number()
    .min(0)
    .max(90, "L'inclinaison doit être entre 0° et 90°"),
  azimuth_deg: z
    .number()
    .min(0)
    .max(360, "L'azimut doit être entre 0° et 360°"),
  N: z.number().min(1, "Le nombre de modules doit être supérieur à 0"),
  loss: z.number().optional(),
});

const pvModuleDesignSchema = z.object({
  module_id: z.string().min(1, "Le module est requis"),
  pvArray: z.array(pvArraySchema).min(1, "Au moins un champ PV est requis"),
});

type PvModuleDesignFormData = z.infer<typeof pvModuleDesignSchema>;

interface PvModuleDesignProps {
  configId: string;
  onDesignCompleted?: () => void;
}

export function PvModuleDesign({
  configId,
  onDesignCompleted,
}: PvModuleDesignProps) {
  const { data: modules, error:modulesError } = useGetAllCellPvComponentByOwnerQuery(undefined);
  const {
    data: existingArrays,
    isLoading: isLoadingArrays,
    error: errorArrays,
  } = useGetPvArraysQuery(configId);
  const [savePvArrays] = useSavePvArraysMutation();
  const [designAllocationPv] = useDesignAllocationPvMutation();
  const [designResults, setDesignResults] = useState<{
    requirement_Wh_day: number;
    total_modules: number;
    coverage_ratio: number;
    arrays: any[];
    results: {
      N: number;
      arrayName: string;
      productivite: number;
      P_pv_W: number;
      production_Wh_day: number;
    }[];
    prodTotal_wh_day: number;
  } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
    setValue,
    watch,
  } = useForm<PvModuleDesignFormData>({
    resolver: zodResolver(pvModuleDesignSchema),
    defaultValues: {
      module_id: "",
      pvArray: [
        {
          array_name: "Champ 1",
          tilt_deg: 15,
          azimuth_deg: 0,
          N: 1,
          loss: 14,
        },
      ],
    },
  });
  useEffect(() => {

    if(errorArrays){
      const error_custom:any=errorArrays
      toast.error(
         error_custom?.data?.detail ||
         error_custom?.data?.error ||
        error_custom?.data?.message ||
          "Une erreur est survenue lors de la configuration des modules PV"
      );
    }

    if(modulesError){
      const error_custom:any=modulesError
      toast.error(
         error_custom?.data?.error ||
        error_custom?.data?.message ||
          "Une erreur est survenue lors de la récupération des modules PV"
      );
    }
  }, [errorArrays,modulesError])
  
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "pvArray",
  });

  // Charger les données existantes quand elles sont disponibles
  useEffect(() => {
    if (existingArrays) {
      // console.log("Existing array: ", existingArrays);
      reset({
        module_id: existingArrays.module_id || "",
        pvArray: existingArrays?.pvArray?.map((item: any) => ({
          ...item,
          N: item.cell_number,
        })) || [
          {
            array_name: "Champ 1",
            tilt_deg: 15,
            azimuth_deg: 90,
            N: 1,
            loss: 14,
          },
        ],
      });
      if (existingArrays.sizing && !existingArrays.sizing.error) {
        setDesignResults(existingArrays.sizing);
      }
    }
  }, [existingArrays, reset]);

  const onSubmit = async (data: PvModuleDesignFormData) => {
    try {
      // console.log("data: ", data);

      // Calculer le dimensionnement
      const result = await designAllocationPv({
        configId,
        ...data,
      }).unwrap();

      // Sauvegarder les champs PV
      await savePvArrays({
        configId,
        ...data,
      }).unwrap();

      setDesignResults(result);

      toast.success(
        "Le dimensionnement des modules PV a été effectué avec succès"
      );

      reset(data);
    } catch (error) {
      if(error){
        const error_custom:any=error
      toast.error(
        error_custom?.data?.message ||
          error_custom?.data?.error ||
          "Une erreur est survenue lors du dimensionnement des modules PV"
      );}
    }
  };

  // useEffect(() => {
  //   console.log("modules: ", modules);
  // }, [modules]);
  // Vérifier si on peut passer à l'étape suivante
  const canProceedToNextStep = () => {
    if (!existingArrays) return false;
    if (isDirty) return false; // Si le formulaire a été modifié, on doit sauvegarder
    return true;
  };

  return (
    <Card>
      <CardContent>
        {isLoadingArrays ? (
          <div className="flex items-center justify-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2">Chargement des champs PV...</span>
          </div>
        ) : (
          <>
            {designResults && (
              <div className="mb-6 p-4 bg-muted rounded-lg">
                <h3 className="text-lg font-semibold mb-4">
                  Résultats du dimensionnement
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Besoin journalier
                    </p>
                    <p className="text-lg font-medium">
                      {(designResults.requirement_Wh_day / 1000).toFixed(2)}{" "}
                      kWh/jour
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Production totale
                    </p>
                    <p className="text-lg font-medium">
                      {(designResults.prodTotal_wh_day / 1000).toFixed(2)}{" "}
                      kWh/jour
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Nombre total de modules
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.total_modules} modules
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Taux de couverture
                    </p>
                    <p className="text-lg font-medium">
                      {(Number(designResults.coverage_ratio) * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="module_id">Module PV</Label>
                <select
                  id="module_id"
                  {...register("module_id")}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                >
                  <option value="">Sélectionner un module</option>
                  {modules?.data?.map((module: any) => (
                    <option key={module.id} value={module.id}>
                      {module?.fabricant} - {module?.model}
                    </option>
                  ))}
                </select>
                {errors.module_id && (
                  <p className="text-sm text-red-500">
                    {errors.module_id.message}
                  </p>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Champs PV</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      append({
                        array_name: `Champ ${fields.length + 1}`,
                        tilt_deg: 15,
                        azimuth_deg: 80,
                        N: 1,
                        loss: 14,
                      })
                    }
                  >
                    Ajouter un champ
                  </Button>
                </div>
                {fields.map((field, index) => (
                  <>
                    <div
                      key={field.id}
                      className="space-y-2 p-4 border rounded"
                    >
                      <div className="flex justify-between items-center">
                        <h4>Champ {index + 1}</h4>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="cursor-pointer"
                          onClick={() => remove(index)}
                        >
                          Supprimer
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label
                            htmlFor={`pvArray.${index}.array_name`}
                            className="pb-2"
                          >
                            Nom
                          </Label>
                          <Input
                            {...register(
                              `pvArray.${index}.array_name` as const
                            )}
                            placeholder="Nom du champ"
                          />
                          {errors.pvArray?.[index]?.array_name && (
                            <p className="text-sm text-red-500">
                              {errors.pvArray[index]?.array_name?.message}
                            </p>
                          )}
                        </div>

                        <div className="col-span-2 flex gap-4">
                          <div className="flex-1">
                            <InclinationDial
                              inclination={Number(
                                watch(`pvArray.${index}.tilt_deg`)
                              )}
                              onChange={(value) =>
                                setValue(`pvArray.${index}.tilt_deg`, value)
                              }
                            />
                            {errors.pvArray?.[index]?.tilt_deg && (
                              <p className="text-sm text-red-500 text-center mt-2">
                                {errors.pvArray[index]?.tilt_deg?.message}
                              </p>
                            )}
                          </div>
                          <div className="flex-1">
                            <OrientationDial
                              orientation={Number(
                                watch(`pvArray.${index}.azimuth_deg`)
                              )}
                              onChange={(value) =>
                                setValue(`pvArray.${index}.azimuth_deg`, value)
                              }
                            />
                            {errors.pvArray?.[index]?.azimuth_deg && (
                              <p className="text-sm text-red-500 text-center mt-2">
                                {errors.pvArray[index]?.azimuth_deg?.message}
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <Label
                            htmlFor={`pvArray.${index}.N`}
                            className="pb-2"
                          >
                            Nombre de modules
                          </Label>
                          <Input
                            type="number"
                            {...register(`pvArray.${index}.N` as const, {
                              valueAsNumber: true,
                            })}
                            placeholder="1"
                          />
                          {errors.pvArray?.[index]?.N && (
                            <p className="text-sm text-red-500">
                              {errors.pvArray[index]?.N?.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor={`pvArray.${index}.loss`}
                            className="pb-2"
                          >
                            Pertes (%)
                          </Label>
                          <Input
                            type="number"
                            {...register(`pvArray.${index}.loss` as const, {
                              valueAsNumber: true,
                            })}
                            placeholder="14"
                          />
                          {errors.pvArray?.[index]?.loss && (
                            <p className="text-sm text-red-500">
                              {errors.pvArray[index]?.loss?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {designResults && (
                      <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-medium mb-2">
                          Résultats du dimensionnement
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Puissance crête (champ)
                            </p>
                            <p className="text-base font-medium">
                              {(designResults?.results.find(
                                (r) => r.arrayName === field.array_name
                              )?.P_pv_W || 0) / 1000}{" "}
                              kWc
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Production journalière
                            </p>
                            <p className="text-base font-medium">
                              {(designResults?.results.find(
                                (r) => r.arrayName === field.array_name
                              )?.production_Wh_day || 0) / 1000}{" "}
                              kWh/jour
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">
                              Productivité par module
                            </p>
                            <p className="text-base font-medium">
                              {(
                                designResults?.results.find(
                                  (r) => r.arrayName === field.array_name
                                )?.productivite || 0
                              ).toFixed(1)}{" "}
                              Wh/jour/module
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ))}
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={!!isSubmitting}
              >
                {isSubmitting ? "Dimensionnement en cours..." : "Dimensionner"}
              </Button>
            </form>

            {existingArrays ? (
              <div className="mt-6">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    {isDirty
                      ? "⚠️ Vous avez des modifications non sauvegardées. Veuillez les sauvegarder avant de continuer."
                      : "✅ Champs PV sauvegardés. Vous pouvez passer à l'étape suivante ou modifier les champs."}
                  </p>
                </div>
                {/* <Button
              type="button"
              className="w-full mt-4"
              variant="secondary"
              disabled={!canProceedToNextStep()}
              onClick={onDesignCompleted}
            >
              Passer à l'étape suivante
            </Button> */}
              </div>
            ) : (
              <div className="mt-6">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    ⚠️ Vous n'avez aucun champ PV sauvegardé. Veuillez en créer
                    avant de continuer.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
