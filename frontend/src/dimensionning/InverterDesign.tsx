import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  useGetInverterConfigQuery,
  useSaveInverterConfigMutation,
  useDesignAllocationInverterMutation,
} from "../redux/inverterApi/inverterApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useGetAllInverterComponentByOwnerQuery } from "@/redux/componentsManageApi/inverterComponent/inverterComponentApi";

const inverterConfigSchema = z.object({
  inverter_id: z.string().min(1, "L'onduleur est requis"),
  typeReseau: z.enum(["MonoPhasé", "Biphasé", "Triphasé"], {
    required_error: "Le type de réseau est requis",
  }),
});

type InverterDesignFormData = z.infer<typeof inverterConfigSchema>;

interface InverterDesignProps {
  configId: string;
  onDesignCompleted?: () => void;
}

export function InverterDesign({
  configId,
  onDesignCompleted,
}: InverterDesignProps) {

  const { data: existingConfig, isLoading: isLoadingConfig ,error:inverterConfigsError} =
    useGetInverterConfigQuery(configId);
  const [saveInverterConfig] = useSaveInverterConfigMutation();
  const [designAllocationInverter, { isLoading: isDesigning }] =
    useDesignAllocationInverterMutation();

    useEffect(()=>{
    if(inverterConfigsError){
      const error_custom:any=inverterConfigsError

      console.log("Erreur lors de la récupération de la configuration des onduleurs:", error_custom);
      toast.error(
         error_custom?.data?.detail ||
         error_custom?.data?.error ||
        error_custom?.data?.message ||
          "Une erreur est survenue lors de la récupération de la configuration des onduleurs"
      );
    }
    },[inverterConfigsError])
  const [designResults, setDesignResults] = useState<{
    puissanceCreteTotale: number;
    vString: number;
    vMpptString: number;
    iTotal: number;
    nbOrientations: number;
    nbModulesSerie: number;
  } | null>(null);
  const [compatibleInverters, setCompatibleInverters] = useState<any[]>([]);
  const [isLoadingCompatible, setIsLoadingCompatible] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
    setValue,
    watch,
  } = useForm<InverterDesignFormData>({
    resolver: zodResolver(inverterConfigSchema),
    defaultValues: {
      inverter_id: "",
      typeReseau: "MonoPhasé",
    },
  });

  const typeReseau = watch("typeReseau");

  // Charger les données existantes quand elles sont disponibles
  useEffect(() => {
    if (existingConfig) {
      console.log("Existing Config onduleur: ", existingConfig);
      reset({
        inverter_id: existingConfig.inverter_id || "",
        typeReseau: existingConfig.typeReseau || "MonoPhasé",
      });
      if (
        existingConfig.dimensionnement &&
        !existingConfig.dimensionnement.error
      ) {
        setDesignResults(existingConfig.dimensionnement.parametres);
      }
    }
  }, [existingConfig, reset]);

  // Charger les onduleurs compatibles quand le type de réseau change
  useEffect(() => {
    const loadCompatibleInverters = async () => {
      if (!configId || !typeReseau) return;

      setIsLoadingCompatible(true);
      try {
        const result = await designAllocationInverter({
          configId,
          typeReseau,
        }).unwrap();
        console.log("Result: ", result);
        if (result.onduleurs && Array.isArray(result.onduleurs)) {
          setCompatibleInverters(result.onduleurs);
        } else {
          setCompatibleInverters([]);
        }
      } catch (error) {
        console.error(
          "Erreur lors du chargement des onduleurs compatibles:",
          error
        );
        setCompatibleInverters([]);
        toast.error("Impossible de charger les onduleurs compatibles");
      } finally {
        setIsLoadingCompatible(false);
      }
    };

    loadCompatibleInverters();
  }, [configId, typeReseau, designAllocationInverter]);

  const onSubmit = async (data: InverterDesignFormData) => {
    try {
      // Vérifier si l'onduleur sélectionné est dans la liste des compatibles
      const isCompatible = compatibleInverters.some(
        (inv) => inv.id === data.inverter_id
      );

      if (!isCompatible) {
        toast.error(
          "L'onduleur sélectionné n'est pas compatible avec votre installation"
        );
        return;
      }

      // Calculer le dimensionnement
      const result = await designAllocationInverter({
        configId,
        ...data,
      }).unwrap();

      // Sauvegarder la configuration de l'onduleur
      await saveInverterConfig({
        configId,
        ...data,
      }).unwrap();

      if (result.parametres) {
        setDesignResults(result.parametres);
      }

      toast.success(
        "Le dimensionnement des onduleurs a été effectué avec succès"
      );
      reset(data);

      if (onDesignCompleted) {
        onDesignCompleted();
      }
    } catch (error) {
      if (error) {
        console.log(
          "Une erreur est survenue lors du dimensionnement des onduleurs",
          error
        );
        const error_custom: any = error;
        toast.error(
          error_custom?.data?.detail ||
            error_custom?.data?.message ||
            error_custom?.data?.error ||
            "Une erreur est survenue lors du dimensionnement des onduleurs"
        );
      }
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
                      Puissance crête totale
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.puissanceCreteTotale.toFixed(2)} W
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tension de string
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.vString.toFixed(2)} V
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tension MPPT de string
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.vMpptString.toFixed(2)} V
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Courant total
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.iTotal.toFixed(2)} A
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Nombre d'orientations
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.nbOrientations}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Modules en série par string
                    </p>
                    <p className="text-lg font-medium">
                      {designResults.nbModulesSerie}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="typeReseau">Type de réseau</Label>
                <select
                  id="typeReseau"
                  {...register("typeReseau")}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                >
                  <option value="MonoPhasé">Monophasé</option>
                  <option value="Biphasé">Biphasé</option>
                  <option value="Triphasé">Triphasé</option>
                </select>
                {errors.typeReseau && (
                  <p className="text-sm text-red-500">
                    {errors.typeReseau.message}
                  </p>
                )}
              </div>

              {isLoadingCompatible ? (
                <div className="flex items-center justify-center p-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  <span className="ml-2">
                    Recherche des onduleurs compatibles...
                  </span>
                </div>
              ) : compatibleInverters.length === 0 ? (
                <div className="p-4 bg-muted rounded-lg mb-4">
                  <p className="text-sm text-muted-foreground">
                    Aucun onduleur compatible n'a été trouvé pour ce type de
                    réseau. Veuillez ajouter des onduleurs compatibles ou
                    changer le type de réseau.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="inverter_id">
                    Onduleur ({compatibleInverters.length} compatible
                    {compatibleInverters.length > 1 ? "s" : ""})
                  </Label>
                  <select
                    id="inverter_id"
                    {...register("inverter_id")}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Sélectionner un onduleur</option>
                    {compatibleInverters.map((inverter: any) => (
                      <option key={inverter.id} value={inverter.id}>
                        {inverter?.fabricant} - {inverter?.model} (
                        {inverter?.puissance_nominale}W)
                      </option>
                    ))}
                  </select>
                  {errors.inverter_id && (
                    <p className="text-sm text-red-500">
                      {errors.inverter_id.message}
                    </p>
                  )}
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting || compatibleInverters.length === 0}
              >
                {isSubmitting ? "Dimensionnement en cours..." : "Dimensionner"}
              </Button>
            </form>

            {existingConfig ? (
              <div className="mt-6">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    {isDirty
                      ? "⚠️ Vous avez des modifications non sauvegardées. Veuillez les sauvegarder avant de continuer."
                      : "✅ Configuration des onduleurs sauvegardée. Vous pouvez passer à l'étape suivante ou modifier la configuration."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    ⚠️ Vous n'avez aucune configuration d'onduleur sauvegardée.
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
