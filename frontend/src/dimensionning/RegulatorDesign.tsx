import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  useGetRegulatorConfigQuery,
  useSaveRegulatorConfigMutation,
  useDesignAllocationRegulatorMutation,
} from "../redux/regulatorApi/regulatorApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useGetAllRegulatorComponentByOwnerQuery } from "@/redux/componentsManageApi/regulatorComponent/regulatorComponentApi";

const regulatorConfigSchema = z.object({
  regulateur_id: z.string().min(1, "Le régulateur est requis"),
  Ns: z.number().min(1, "Le nombre de cellules en série doit être au moins 1"),
});

type RegulatorDesignFormData = z.infer<typeof regulatorConfigSchema>;

interface RegulatorDesignProps {
  configId: string;
  onDesignCompleted?: () => void;
}

export function RegulatorDesign({
  configId,
  onDesignCompleted,
}: RegulatorDesignProps) {
  const { data: regulators, error:regulatorsError } =
    useGetAllRegulatorComponentByOwnerQuery(undefined);
  const { data: existingConfig, isLoading: isLoadingConfig, error: configregulatorError} =
    useGetRegulatorConfigQuery(configId);
  const [saveRegulatorConfig] = useSaveRegulatorConfigMutation();
  const [designAllocationRegulator] = useDesignAllocationRegulatorMutation();
  const [designResults, setDesignResults] = useState<{
    Ns: number;
    Ppv: number;
    Us: number;
    Ireg: number;
    Nreg: number;
    Ireg_total: number;
    Ureg: number;
    courant_charge_max_regulateur: number;
  } | null>(null);


  useEffect(()=>{

       if(configregulatorError){
      const error_custom:any=configregulatorError
      toast.error(
         error_custom?.data?.detail ||
         error_custom?.data?.error ||
        error_custom?.data?.message ||
          "Une erreur est survenue lors de la récupération de la configuration des régulateurs"
      );
    }

    if(regulatorsError){
      const error_custom:any=regulatorsError
      toast.error(
         error_custom?.data?.error ||
        error_custom?.data?.message ||
          "Une erreur est survenue lors de la récupération des regulateurs "
      );
    }
  },[
    regulatorsError,configregulatorError
  ])
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
    setValue,
    watch,
  } = useForm<RegulatorDesignFormData>({
    resolver: zodResolver(regulatorConfigSchema),
    defaultValues: {
      regulateur_id: "",
      Ns: 1,
    },
  });

  // Charger les données existantes quand elles sont disponibles
  useEffect(() => {
    if (existingConfig) {
      console.log("Exisiting Config regulateur: ", existingConfig);
      reset({
        regulateur_id: existingConfig.regulator_id || "",
        Ns: existingConfig.cell_strings || 1,
      });
      if (existingConfig.sizing && !existingConfig.sizing.error) {
        setDesignResults({
          Ns: existingConfig.Ns,
          Ppv: existingConfig.sizing.Ppv,
          Us: existingConfig.sizing.Us,
          Ireg: existingConfig.sizing.Ireg,
          Nreg: existingConfig.sizing.Nreg,
          Ireg_total: existingConfig.sizing.Ireg_total,
          courant_charge_max_regulateur:
            existingConfig.sizing.courant_charge_max_regulateur,
          Ureg: existingConfig.sizing.Ureg, //tension nominale de régulation
        });
      }
    }
  }, [existingConfig, reset]);

  const onSubmit = async (data: RegulatorDesignFormData) => {
    try {
      // Calculer le dimensionnement
      const result = await designAllocationRegulator({
        configId,
        ...data,
      }).unwrap();

      // Sauvegarder la configuration du régulateur
      await saveRegulatorConfig({
        configId,
        ...data,
      }).unwrap();

      setDesignResults({
        Ns: data.Ns,
        Ppv: result.Ppv,
        Us: result.Us,
        Ireg: result.Ireg,
        Nreg: result.Nreg,
        Ireg_total: result.Ireg_total,
        courant_charge_max_regulateur: result.courant_charge_max_regulateur,
        Ureg: result.Ureg,
      });

      toast.success(
        "Le dimensionnement des régulateurs a été effectué avec succès"
      );
      reset(data);
    } catch (error) {
           if(error){
      console.log("Une erreur est survenue lors du dimensionnement des régulateurs:",error)
        const error_custom:any=error
      toast.error(
        error_custom?.data?.detail ||
        error_custom?.data?.message ||
          error_custom?.data?.error ||
        "Une erreur est survenue lors du dimensionnement des régulateurs"
      );}
    }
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
                      Puissance totale du champ PV
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.Ppv.toFixed(2)} W
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tension du système
                    </p>
                    <p className="text-lg font-medium">{designResults.Us} V</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Courant de régulation
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.Ireg} A
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Nombre de régulateurs
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.Nreg} régulateurs
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Courant total de régulation
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.Ireg_total} A
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Courant max par régulateur
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.courant_charge_max_regulateur} A
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tension nominale de régulation
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.Ureg} V
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="regulateur_id">Régulateur</Label>
                <select
                  id="regulateur_id"
                  {...register("regulateur_id")}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                >
                  <option value="">Sélectionner un régulateur</option>
                  {regulators?.data?.map((regulator: any) => (
                    <option key={regulator.id} value={regulator.id}>
                      {regulator?.fabricant} - {regulator?.model} (
                      {regulator?.courant_charge_max}A)
                    </option>
                  ))}
                </select>
                {errors.regulateur_id && (
                  <p className="text-sm text-red-500">
                    {errors.regulateur_id.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="Ns" className="mb-2">
                  Nombre de cellules en série
                </Label>
                <Input
                  type="number"
                  id="Ns"
                  {...register("Ns", { valueAsNumber: true })}
                />
                {errors.Ns && (
                  <p className="text-sm text-red-500">{errors.Ns.message}</p>
                )}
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
                      : "✅ Configuration des régulateurs sauvegardée. Vous pouvez passer à l'étape suivante ou modifier la configuration."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    ⚠️ Vous n'avez aucune configuration de régulateur
                    sauvegardée. Veuillez en créer une avant de continuer.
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
