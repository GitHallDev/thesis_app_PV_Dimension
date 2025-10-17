import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  useGetConsommationProfileByConfigurationQuery,
  useSaveConsommationProfileMutation,
} from "@/redux/consommationProfileApi/consommationProfileApi";

const applianceSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  qty: z.number().min(1, "La quantité doit être supérieure à 0"),
  power_w: z.number().min(1, "La puissance doit être supérieure à 0"),
  hours_day: z.number().min(0).max(24, "Les heures doivent être entre 0 et 24"),
  hours_night: z
    .number()
    .min(0)
    .max(24, "Les heures doivent être entre 0 et 24"),
});

const consommationProfileSchema = z.object({
  mode: z.enum(["bill", "appliances"]),
  Ej_day_kwh: z
    .number()
    .min(0.1, "La consommation doit être supérieure à 0.1")
    .optional(),
  Ej_night_kwh: z
    .number()
    .min(0.1, "La consommation doit être supérieure à 0.1")
    .optional(),
  appliances: z.array(applianceSchema).optional(),
});

type ConsommationProfileSchema = z.infer<typeof consommationProfileSchema>;

interface ConsommationProfileProps {
  configId: string;
  open: boolean;
  onProfileCreated?: () => void;
}

const ConsommationProfile: React.FC<ConsommationProfileProps> = ({
  configId,
  open,
  onProfileCreated,
}) => {
  const {
    data: existingProfile,
    isLoading: isLoadingConsommationProfile,
    error: configsError,
  } = useGetConsommationProfileByConfigurationQuery(configId, { skip: !open });

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ConsommationProfileSchema>({
    resolver: zodResolver(consommationProfileSchema),
    defaultValues: {
      mode: "bill",
      Ej_day_kwh: 0.1,
      Ej_night_kwh: 0.1,
      appliances: [],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "appliances",
  });

  const billMode = watch("mode");

useEffect(()=>{
  // console.log( "ERROR: ",configsError)
    if(configsError){
      const error_custom:any=configsError
      toast.error(
         error_custom?.data?.detail ||
        error_custom?.data?.message ||
         error_custom?.data?.error ||
          "Une erreur est survenue lors de la récupération du profil de consommation"
      );
    }
},[configsError])

  // Charger les données existantes quand elles sont disponibles
  useEffect(() => {
    if (existingProfile) {
      console.log("profil: ", existingProfile);
      // setValue("mode", existingProfile.mode);
      if (existingProfile.mode === "bill") {
        reset({
          Ej_day_kwh: existingProfile.details?.Ej_day_kwh || 0.1,
          Ej_night_kwh: existingProfile.details?.Ej_night_kwh || 0.1,
          appliances: [],
          mode: existingProfile.mode || "bill",
        });
        // setValue("Ej_day_kwh", existingProfile.details?.Ej_day_kwh || 0.1);
        // setValue("Ej_night_kwh", existingProfile.details?.Ej_night_kwh || 0.1);
        // replace([])
      } else if (existingProfile?.details.length) {
        reset({
          Ej_day_kwh: 0.1,
          Ej_night_kwh: 0.1,
          mode: existingProfile.mode || "appliances",
          appliances: existingProfile.details,
        });
        // setValue("Ej_day_kwh",0.1)
        // setValue("Ej_night_kwh",0.1)
        // replace([])
        // existingProfile.details.forEach((appliance: any) => {
        //   append(appliance);
        // });
      }
    }
  }, [existingProfile, setValue, append]);

  const [saveConsommationProfile] = useSaveConsommationProfileMutation();

  const handleAddAppliance = () => {
    append({ name: "", qty: 1, power_w: 0, hours_day: 0, hours_night: 0 });
  };


  const onSubmit = async (data: ConsommationProfileSchema) => {
    try {
      const profileData = {
        configId,
        bill_mode: data.mode === "bill",
        Ej_day_kwh: data.mode === "bill" ? data.Ej_day_kwh : undefined,
        Ej_night_kwh: data.mode === "bill" ? data.Ej_night_kwh : undefined,
        appliances: data.mode !== "bill" ? data.appliances : undefined,
      };
      await saveConsommationProfile(profileData).unwrap();
      toast.success("Profil de consommation sauvegardé avec succès");
      // onProfileCreated?.();
    } catch (error) {
     if(error){
      console.log("erreur lors de la définition du profil de consommation:",error)
        const error_custom:any=error
      toast.error(
        error_custom?.data?.message ||
          error_custom?.data?.error ||
          "Une erreur est survenue lors de la définition du profil de consommation "
      );}
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Profil de Consommation</span>
          <div className="flex items-center space-x-2">
            <Label htmlFor="bill-mode">Mode Facture</Label>
            <Switch
              id="bill-mode"
              checked={billMode === "bill"}
              onCheckedChange={(checked) =>
                setValue("mode", checked ? "bill" : "appliances")
              }
            />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {billMode === "bill" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="pb-1">Consommation journalière (kWh)</Label>
                  <Input
                    type="number"
                    step={0.001}
                    {...register("Ej_day_kwh", { valueAsNumber: true })}
                    placeholder="Ex: 10"
                    className="mt-1"
                  />
                  {errors.Ej_day_kwh && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.Ej_day_kwh.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="pb-1">Consommation nocturne (kWh)</Label>
                  <Input
                    type="number"
                    step={0.001}
                    {...register("Ej_night_kwh", { valueAsNumber: true })}
                    placeholder="Ex: 5"
                    className="mt-1"
                  />
                  {errors.Ej_night_kwh && (
                    <p className="text-sm text-destructive mt-1">
                      {errors.Ej_night_kwh.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Liste des Appareils</h3>
                <Button
                  type="button"
                  onClick={handleAddAppliance}
                  variant="outline"
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un appareil
                </Button>
              </div>
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid grid-cols-6 gap-4 items-end border p-4 rounded-lg"
                >
                  <div className="col-span-6 mb-4">
                    <Label className="pb-2">Nom</Label>
                    <Input
                      {...register(`appliances.${index}.name`)}
                      placeholder="Ex: Télévision"
                      className="mt-1"
                    />
                    {errors.appliances?.[index]?.name && (
                      <p className="text-sm text-destructive mt-1">
                        {errors.appliances[index]?.name?.message}
                      </p>
                    )}
                  </div>
                  <div className="col-auto">
                    <Label className="pb-2">Quantité</Label>
                    <Input
                      type="number"
                      {...register(`appliances.${index}.qty`, {
                        valueAsNumber: true,
                      })}
                      className="mt-1 w-full"
                    />
                    {errors.appliances?.[index]?.qty && (
                      <p className="text-sm text-destructive mt-1">
                        {errors.appliances[index]?.qty?.message}
                      </p>
                    )}
                  </div>
                  <div className="col-auto">
                    <Label className="pb-2">Puissance (W)</Label>
                    <Input
                      type="number"
                      {...register(`appliances.${index}.power_w`, {
                        valueAsNumber: true,
                      })}
                      className="mt-1 w-full"
                    />
                    {errors.appliances?.[index]?.power_w && (
                      <p className="text-sm text-destructive mt-1">
                        {errors.appliances[index]?.power_w?.message}
                      </p>
                    )}
                  </div>
                  <div className="col-auto">
                    <Label className="pb-2">Heures (Jour)</Label>
                    <Input
                      type="number"
                      {...register(`appliances.${index}.hours_day`, {
                        valueAsNumber: true,
                      })}
                      className="mt-1 w-full"
                    />
                    {errors.appliances?.[index]?.hours_day && (
                      <p className="text-sm text-destructive mt-1">
                        {errors.appliances[index]?.hours_day?.message}
                      </p>
                    )}
                  </div>
                  <div className="col-span-1">
                    <Label className="pb-2">Heures (Nuit)</Label>
                    <Input
                      type="number"
                      {...register(`appliances.${index}.hours_night`, {
                        valueAsNumber: true,
                      })}
                      className="mt-1 w-full"
                    />
                    {errors.appliances?.[index]?.hours_night && (
                      <p className="text-sm text-destructive mt-1">
                        {errors.appliances[index]?.hours_night?.message}
                      </p>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    className="mb-1"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
          <Button
            className="w-full mt-6 cursor-pointer bg-transparent border text-primary border-primary hover:bg-primary hover:text-white"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Sauvegarde en cours..." : "Sauvegarder le profil"}
          </Button>
        </form>
      </CardContent>
      {existingProfile ? (
        <div className="px-6 pb-6">
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              {isDirty
                ? "⚠️ Vous avez des modifications non sauvegardées. Veuillez les sauvegarder avant de continuer."
                : "✅ Profil de consommation chargé. Vous pouvez passer à l'étape suivante ou modifier le profil."}
            </p>
          </div>
        </div>
      ):(
        <div className="px-6 pb-6">
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              ⚠️ Vous n'avez aucun profil de consommation sauvegardées. Veuillez en créer avant de continuer.
            </p>
          </div>
        </div>
      )}
    </Card>
  );
};

export default ConsommationProfile;
