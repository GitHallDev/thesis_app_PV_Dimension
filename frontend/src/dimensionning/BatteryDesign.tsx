import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  useGetBatteryConfigQuery,
  useSaveBatteryConfigMutation,
  useDesignAllocationBatteryMutation,
} from "../redux/batteryApi/batteryApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useGetAllBatterieComponentByOwnerQuery } from "@/redux/componentsManageApi/batterieComponent/batterieComponentApi";

const batteryConfigSchema = z.object({
  battery_id: z.string().min(1, "La batterie est requise"),
  system_voltage: z
    .number()
    .min(12, "La tension système doit être d'au moins 12V"),
  days_of_autonomy: z
    .number()
    .min(0.5, "L'autonomie doit être d'au moins 0.5 jour"),
});

type BatteryDesignFormData = z.infer<typeof batteryConfigSchema>;

interface BatteryDesignProps {
  configId: string;
  system_voltage: number;
  onDesignCompleted?: () => void;
}

export function BatteryDesign({
  configId,
  system_voltage,
  onDesignCompleted,
}: BatteryDesignProps) {
  const { data: batteries, error: batteriesError } =
    useGetAllBatterieComponentByOwnerQuery(undefined);
  const {
    data: existingConfig,
    isLoading: isLoadingConfig,
    error: configBatterieError,
  } = useGetBatteryConfigQuery(configId);
  const [saveBatteryConfig] = useSaveBatteryConfigMutation();
  const [designAllocationBattery] = useDesignAllocationBatteryMutation();
  const [designResults, setDesignResults] = useState<{
    required_capacity_Wh: number;
    battery_voltage: number;
    batteries_in_series: number;
    parallel_strings: number;
    total_batteries: number;
    total_capacity_Wh: number;
    autonomy_days: number;
  } | null>(null);

  useEffect(() => {
    if (configBatterieError) {
      const error_custom: any = configBatterieError;
      toast.error(
        error_custom?.data?.detail ||
          error_custom?.data?.error ||
          error_custom?.data?.message ||
          "Une erreur est survenue lors de la récupération de la configuration des batteries"
      );
    }

    if (batteriesError) {
      const error_custom: any = batteriesError;
      toast.error(
        error_custom?.data?.error ||
          error_custom?.data?.message ||
          "Une erreur est survenue lors de la récupération des batteries"
      );
    }
  }, [batteriesError, configBatterieError]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
    setValue,
    watch,
  } = useForm<BatteryDesignFormData>({
    resolver: zodResolver(batteryConfigSchema),
    defaultValues: {
      battery_id: "",
      system_voltage: system_voltage || 12,
      days_of_autonomy: 1,
    },
  });

  // Charger les données existantes quand elles sont disponibles
  useEffect(() => {
    if (existingConfig) {
      console.log("existing config: ", existingConfig);
      reset({
        battery_id: existingConfig.battery_id || "",
        system_voltage: system_voltage || 12,
        days_of_autonomy: existingConfig.Nj || 1,
      });
      if (existingConfig.sizing && !existingConfig.sizing.error) {
        setDesignResults({
          autonomy_days: existingConfig?.Nj || 1,
          battery_voltage: system_voltage || 12,
          batteries_in_series: existingConfig?.sizing?.batterie_serie || 0,
          parallel_strings: existingConfig?.sizing?.batterie_parallele || 0,
          total_batteries: existingConfig?.sizing?.number_batterie || 0,
          total_capacity_Wh:
            existingConfig?.sizing?.energie_batterie *
              existingConfig?.sizing?.number_batterie || 0,
          required_capacity_Wh: existingConfig?.sizing?.energie_stockage || 0,
        });
      }
    }
  }, [existingConfig, reset]);

  const onSubmit = async (data: BatteryDesignFormData) => {
    try {
      // Calculer le dimensionnement
      const result = await designAllocationBattery({
        configId,
        ...data,
        Nj: data.days_of_autonomy,
      }).unwrap();
      console.log("result dimensionnement: ", result);
      // Sauvegarder la configuration de la batterie
      await saveBatteryConfig({
        configId,
        ...data,
        number_batterie: result?.number_batterie,
        Nj: data.days_of_autonomy,
      }).unwrap();

      console.log(
        "result of dimension: ",
        result?.energie_batterie * result?.number_batterie
      );

      setDesignResults({
        autonomy_days: data.days_of_autonomy || 1,
        battery_voltage: system_voltage || 12,
        batteries_in_series: result?.batterie_serie || 0,
        parallel_strings: result?.batterie_parallele || 0,
        total_batteries: result?.number_batterie || 0,
        total_capacity_Wh:
          result?.energie_batterie * result?.number_batterie || 0,
        required_capacity_Wh: result?.energie_stockage || 0,
      });
      toast.success(
        "Le dimensionnement des batteries a été effectué avec succès"
      );

      reset(data);
    } catch (error) {
      if (error) {
        console.log(
          "Une erreur est survenue lors du dimensionnement des batteries",
          error
        );
        const error_custom: any = error;
        toast.error(
          error_custom?.data?.detail ||
            error_custom?.data?.message ||
            error_custom?.data?.error ||
            "Une erreur est survenue lors du dimensionnement des batteries"
        );
      }
    }
  };

  // Vérifier si on peut passer à l'étape suivante
  const canProceedToNextStep = () => {
    if (!existingConfig) return false;
    if (isDirty) return false; // Si le formulaire a été modifié, on doit sauvegarder
    return true;
  };

  return (
    <Card>
      <CardContent>
        {isLoadingConfig ? (
          <div className="flex items-center justify-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2">Chargement de la configuration...</span>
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
                      Capacité requise
                    </p>
                    <p className="text-lg font-medium">
                      {(designResults.required_capacity_Wh / 1000).toFixed(2)}{" "}
                      kWh
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tension du système
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.battery_voltage} V
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Batteries en série
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.batteries_in_series} batteries
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Chaînes en parallèle
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.parallel_strings} chaînes
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Nombre total de batteries
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.total_batteries} batteries
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Capacité totale
                    </p>
                    <p className="text-lg font-medium">
                      {(designResults.total_capacity_Wh / 1000).toFixed(2)} kWh
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Autonomie effective
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.autonomy_days} jours
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="battery_id">Batterie</Label>
                <select
                  id="battery_id"
                  {...register("battery_id")}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                >
                  <option value="">Sélectionner une batterie</option>
                  {batteries?.data?.map((battery: any) => (
                    <option key={battery.id} value={battery.id}>
                      {battery?.fabricant} - {battery?.model} (
                      {battery?.voltage}V, {battery?.capacity_ah}Ah)
                    </option>
                  ))}
                </select>
                {errors.battery_id && (
                  <p className="text-sm text-red-500">
                    {errors.battery_id.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="system_voltage" className="mb-2">
                    Tension système (V)
                  </Label>
                  <Input
                    disabled
                    readOnly
                    type="number"
                    id="system_voltage"
                    {...register("system_voltage", { valueAsNumber: true })}
                  />
                  {errors.system_voltage && (
                    <p className="text-sm text-red-500">
                      {errors.system_voltage.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="days_of_autonomy" className="mb-2">
                    Jours d'autonomie
                  </Label>
                  <Input
                    type="number"
                    step={0.1}
                    id="days_of_autonomy"
                    {...register("days_of_autonomy", { valueAsNumber: true })}
                  />
                  {errors.days_of_autonomy && (
                    <p className="text-sm text-red-500">
                      {errors.days_of_autonomy.message}
                    </p>
                  )}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Dimensionnement en cours..." : "Dimensionner"}
              </Button>
            </form>

            {existingConfig ? (
              <div className="mt-6">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    {isDirty
                      ? "⚠️ Vous avez des modifications non sauvegardées. Veuillez les sauvegarder avant de continuer."
                      : "✅ Configuration des batteries sauvegardée. Vous pouvez passer à l'étape suivante ou modifier la configuration."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    ⚠️ Vous n'avez aucune configuration de batterie sauvegardée.
                    Veuillez en créer une avant de continuer.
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
