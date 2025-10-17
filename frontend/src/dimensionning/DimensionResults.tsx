import { InteractivePVChart } from "@/charts/InteractivePVChart";
import { ProductionBarChart } from "@/charts/pvProductionChart";
import { ChartLineMultiple } from "@/charts/solarGraphChart";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLazyGetCellPvComponentQuery } from "@/redux/componentsManageApi/cellPVComponent/cellPVComponentApi";
import { useGetConfigurationQuery } from "@/redux/configurationApi/configurationApi";
import { useGetInverterConfigQuery } from "@/redux/inverterApi/inverterApi";
import { useGetProjectQuery } from "@/redux/projectApi/projectApi";
import {
  useLazyPvCalcQuery,
  useLazySeriesCalcQuery,
} from "@/redux/pvGisApi/pvGisApi";
import { useGetPvArraysQuery } from "@/redux/pvModuleApi/pvModuleApi";
import { useGetRegulatorConfigQuery } from "@/redux/regulatorApi/regulatorApi";
import { useGetBatteryConfigQuery } from "@/redux/batteryApi/batteryApi";
import { useGetConsommationProfileByConfigurationQuery } from "@/redux/consommationProfileApi/consommationProfileApi";
import { useGeneratePDFMutation } from "@/redux/pdfApi/pdfApi";

import { useEffect, useState } from "react";
import { toast } from "sonner";

export function DimensionResults({
  configId,
  projectId,
}: {
  configId: string;
  projectId: string;
}) {
  const { data: project } = useGetProjectQuery(projectId);

  const { data: config } = useGetConfigurationQuery(configId);

  const [lazyGetSeriesCalc, { isLoading: isLoadingSeriesCalc }] =
    useLazySeriesCalcQuery();
  const [lazyGetPvCalc] = useLazyPvCalcQuery();

  const [generatePDF, { isLoading: isGeneratingPDF }] =
    useGeneratePDFMutation();

  const handleGeneratePDF = async () => {
    try {
      // const payload = {
      //   projectId,
      //   configId,
      // };

      // Capture le DOM complet de la page actuelle
      const html = document.documentElement.outerHTML;
      // const htmlJSON = JSON.stringify({ html });
      // console.log("Taille du HTML :", html.length);

      const response = await generatePDF({id_project:projectId,payload: html}).unwrap();
      // Assuming the API returns a blob or a URL to the PDF
      const blob = new Blob([response], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `dimensionnement_${configId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success("PDF généré avec succès");
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error);
      const error_custom: any = error;
      toast.error(
        error_custom?.data?.message ||
          error_custom?.data?.error ||
          "Erreur lors de la génération du PDF"
      );
    }
  };

  // récupération du profil de consommation
  const { data: consommationProfile, isLoading: isLoadingProfile } =
    useGetConsommationProfileByConfigurationQuery(configId);

  // Récupération des arrays de panneaux solaires
  const { data: existingArrays, error: errorArrays } =
    useGetPvArraysQuery(configId);
  const [lazyGetPvModule] = useLazyGetCellPvComponentQuery(
    existingArrays?.module_id
  );

  // Récupération de la configuration du régulateur
  const { data: existingRegulatorConfig } =
    useGetRegulatorConfigQuery(configId);

  // Récupération de la configuration des batteries
  const { data: existingBatteryConfig, error: errorBatteryConfig } =
    useGetBatteryConfigQuery(configId);

  // Récupération de la configuration de l'inverseur
  const { data: existingInverterConfig } = useGetInverterConfigQuery(configId);

  useEffect(() => {
    // verifier si le dimensionnement des modules n'as pas eu d'erreur
    if (existingArrays?.sizing && existingArrays?.sizing.error) {
      toast.error(existingArrays.sizing && existingArrays?.sizing.error);
    }
    if (errorArrays) {
      const error_custom: any = errorArrays;
      toast.error(error_custom);
    }
    if (errorBatteryConfig) {
      const error_custom: any = errorBatteryConfig;
      toast.error(
        error_custom?.data?.detail ||
          error_custom?.data?.error ||
          error_custom?.data?.message ||
          "Une erreur est survenue lors de la récupération de la configuration des batteries"
      );
    }
  }, [existingArrays, errorArrays]);

  const [selectedPvArray, setSelectedPvArray] = useState<any>(
    existingArrays?.pvArray[0]
  );

  const [seriesCalcDataString, setSeriesCalcDataString] = useState<string>("");
  const [pvCalcDataString, setPvCalcDataString] = useState<string>("");

  const convertAzimutToPVGIS = (azimut: number) => {
    let aspect = azimut - 180;
    if (aspect > 180) aspect -= 360;
    if (aspect < -180) aspect += 360;
    return aspect;
  };

  const fetchIrradiationData = async (yearStart: number, yearEnd: number) => {
    try {
      if (!config) return;

      if (yearEnd < yearStart) {
        toast.error("L'année de fin doit être supérieure à l'année de début");
        return;
      }

      if (yearEnd > 2020) {
        toast.error("L'année de fin ne doit pas dépasser 2020");
        return;
      }

      if (yearStart < 2005) {
        toast.error("L'année de début ne doit pas etre inférieure à 2005");
        return;
      }

      const params = {
        latitude: project?.data?.latitude ?? 43.23,
        longitude: project?.data?.longitude ?? 0,
        startYear: yearStart,
        endYear: yearEnd,
        angle: selectedPvArray?.tilt_deg ?? 0,
        aspect: convertAzimutToPVGIS(selectedPvArray?.azimuth_deg ?? 0),
        outputformat: "json",
      };

      const module = await lazyGetPvModule(existingArrays?.module_id).unwrap();
      const pvCalcParams = {
        latitude: project?.data?.latitude ?? 43.23,
        longitude: project?.data?.longitude ?? 0,
        loss: project?.data?.loss ?? 14,
        peakpower: module?.data.puissance_crete,
        angle: selectedPvArray?.tilt_deg ?? 0,
        aspect: convertAzimutToPVGIS(selectedPvArray?.azimuth_deg ?? 0),
        outputformat: "json",
      };

      const data = await lazyGetSeriesCalc(params).unwrap();
      setSeriesCalcDataString(JSON.stringify(data));

      const dataPvCalc = await lazyGetPvCalc(pvCalcParams).unwrap();
      setPvCalcDataString(JSON.stringify(dataPvCalc));
    } catch (error) {
      console.error("Error fetching irradiation data:", error);

      const error_custom: any = error;
      toast.error(
        error_custom?.data?.message ||
          error_custom?.data?.error ||
          "Erreur lors de la récupération des données PVGIS"
      );
    }
  };

  return (
    <Card className="p-8 shadow-lg  space-y-8">
      {/* --- HEADER --- */}
      <div className="border-b pb-4 flex justify-between items-center">
        <div className="flex-1 text-center">
          <h1 className="text-2xl font-bold uppercase tracking-wide">
            Rapport Photovoltaïque Dimensionnement
          </h1>
          <p className="text-sm mt-2">Configuration ID: {configId}</p>
        </div>
        <Button
          onClick={handleGeneratePDF}
          disabled={isGeneratingPDF}
          className="ml-4 hover:cursor-pointer"
        >
          {isGeneratingPDF ? "Génération..." : "Générer PDF"}
        </Button>
      </div>

      {/* --- PROJECT INFO --- */}
      {project && (
        <section className="space-y-4 avoid-page-break">
          <h2 className="text-lg font-semibold border-b pb-1">
            Projet Information
          </h2>
          <table className="w-full text-sm border">
            <tbody>
              <tr className="border-b">
                <td className="font-medium w-1/3 p-2">Projet ID</td>
                <td className="p-2">{project?.data?.id}</td>
              </tr>
              <tr className="border-b">
                <td className="font-medium p-2">Projet Nom</td>
                <td className="p-2">{project?.data?.project_name}</td>
              </tr>
              <tr>
                <td className="font-medium p-2">Coordonnées</td>
                <td className="p-2">
                  {project?.data?.latitude}, {project?.data?.longitude}
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      )}

      {/* --- PARAMETERS --- */}
      <section className="space-y-4 avoid-page-break">
        <h2 className="text-lg font-semibold border-b pb-1">
          Paramètres de Calcul
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium">PV Module</label>
            <select
              className="w-full mt-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 scrollbar-hide  bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              value={selectedPvArray?.id}
              onChange={(e) =>
                setSelectedPvArray(
                  existingArrays.pvArray.find(
                    (arr: any) => arr.id === e.target.value
                  )
                )
              }
            >
              {existingArrays?.pvArray.map((array: any) => (
                <option key={array.id} value={array.id}>
                  {array.array_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium">Période(Années)</label>
            <div className="flex gap-2 mt-1">
              <input
                type="number"
                id="yearStart"
                min="2005"
                max="2020"
                defaultValue={2005}
                className="w-full px-3 py-2 border rounded-md "
              />
              <span className="self-center text-gray-600">au</span>
              <input
                type="number"
                id="yearEnd"
                min="2005"
                max="2020"
                defaultValue={2020}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>
          </div>

          <div className="flex items-end">
            <Button
              disabled={isLoadingSeriesCalc}
              className="w-full hover:cursor-pointer hover:bg-primary-100 dark:hover:bg-transparent dark:hover:border dark:hover:border-primary hover:text-primary"
              onClick={() => {
                const start = parseInt(
                  (document.getElementById("yearStart") as HTMLInputElement)
                    .value,
                  10
                );
                const end = parseInt(
                  (document.getElementById("yearEnd") as HTMLInputElement)
                    .value,
                  10
                );
                fetchIrradiationData(start, end);
              }}
            >
              {isLoadingSeriesCalc ? "Chargement..." : "Afficher données PVGIS"}
            </Button>
          </div>
        </div>
      </section>

      {/* --- PVGIS DATA --- */}
      <section className="space-y-8 avoid-page-break">
        <h2 className="text-lg font-semibold border-b pb-1">Données PVGIS</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {seriesCalcDataString && (
            <div>
              <h3 className="text-base font-medium mb-2 text-gray-700">
                Données D'irradiation PVGIS
              </h3>
              <InteractivePVChart data={seriesCalcDataString} />
            </div>
          )}

          {pvCalcDataString && (
            <div>
              <h3 className="text-base font-medium mb-2 text-gray-700">
                Production mensuelle d'un module PV(Wh)
              </h3>
              <ProductionBarChart data={pvCalcDataString} />
            </div>
          )}
        </div>

        <div>
          <h3 className="text-base font-medium mb-2 text-gray-700">
            Vue d'ensemble du chemin solaire
          </h3>
          <ChartLineMultiple
            lat={project?.data?.latitude ?? 43.23}
            long={project?.data?.longitude ?? 0}
            alt={project?.data?.hauteur ?? 0}
            startYear={new Date().getFullYear()}
            endYear={new Date().getFullYear()}
          />
        </div>
      </section>

      {/* --- PROFILE DE CONSOMMATION DU PROJET --- */}
      {!isLoadingProfile && consommationProfile && (
        <section className="space-y-4 mb-6 avoid-page-break">
          <h2 className="text-lg font-semibold border-b pb-1">
            Profil de consommation
          </h2>
          {consommationProfile.mode === "bill" ? (
            <div className="grid grid-cols-2 gap-4 bg-muted/40 p-4 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">
                  Énergie journalière
                </p>
                <p className="text-lg font-medium">
                  {consommationProfile.details?.Ej_day_kwh ?? "-"} kWh
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Énergie nocturne
                </p>
                <p className="text-lg font-medium">
                  {consommationProfile.details?.Ej_night_kwh ?? "-"} kWh
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground">
                  Consommation totale
                </p>
                <p className="text-lg font-medium">
                  {(
                    (consommationProfile.details?.Ej_day_kwh ?? 0) +
                    (consommationProfile.details?.Ej_night_kwh ?? 0)
                  ).toFixed(2)}{" "}
                  kWh / jour
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-md font-semibold">Appareils enregistrés</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm border">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-3 py-2 text-left">Nom</th>
                      <th className="px-3 py-2 text-left">Quantité</th>
                      <th className="px-3 py-2 text-left">Puissance (W)</th>
                      <th className="px-3 py-2 text-left">Heures jour</th>
                      <th className="px-3 py-2 text-left">Heures nuit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {consommationProfile.details?.map(
                      (app: any, index: number) => (
                        <tr key={index} className="border-t">
                          <td className="px-3 py-1">{app.name}</td>
                          <td className="px-3 py-1">{app.qty}</td>
                          <td className="px-3 py-1">{app.power_w}</td>
                          <td className="px-3 py-1">{app.hours_day}</td>
                          <td className="px-3 py-1">{app.hours_night}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* --- PV FIELD DIMENSIONING RESULTS --- */}
      {existingArrays?.sizing && !existingArrays?.sizing.error && (
        <section className="space-y-6 avoid-page-break">
          <h2 className="text-lg font-semibold border-b pb-1">
            Résultats du dimensionnement des champs PV
          </h2>

          {/* Résultats globaux */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-muted/40 p-4 rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Besoin journalier</p>
              <p className="text-lg font-medium">
                {(existingArrays.sizing.requirement_Wh_day / 1000).toFixed(2)}{" "}
                kWh/jour
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Production totale</p>
              <p className="text-lg font-medium">
                {(existingArrays.sizing.prodTotal_wh_day / 1000).toFixed(2)}{" "}
                kWh/jour
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Nombre total de modules
              </p>
              <p className="text-lg font-medium">
                {existingArrays.sizing.total_modules}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Taux de couverture
              </p>
              <p className="text-lg font-medium">
                {(Number(existingArrays.sizing.coverage_ratio) * 100).toFixed(
                  0
                )}
                %
              </p>
            </div>
          </div>

          {/* Résultats par champ PV */}
          <div className="space-y-4">
            <h3 className="text-base font-medium mt-4">Détails par champ PV</h3>
            <table className="w-full border text-sm">
              <thead className="bg-muted/60">
                <tr>
                  <th className="p-2 text-left border">Nom du champ</th>
                  <th className="p-2 text-left border">Inclinaison (°)</th>
                  <th className="p-2 text-left border">Orientation (°)</th>
                  <th className="p-2 text-left border">
                    Puissance crête du champ(kWc)
                  </th>
                  <th className="p-2 text-left border">
                    Production journalière (kWh/j)
                  </th>
                  <th className="p-2 text-left border">
                    Productivité (Wh/j/module)
                  </th>
                  <th className="p-2 text-left border">Nombre de modules</th>
                </tr>
              </thead>
              <tbody>
                {existingArrays.pvArray?.map((array: any) => {
                  const result = existingArrays.sizing.results.find(
                    (r: any) => r.arrayName === array.array_name
                  );

                  return (
                    <tr key={array.id} className="hover:bg-muted/30">
                      <td className="p-2 border">{array.array_name}</td>
                      <td className="p-2 border">{array.tilt_deg}°</td>
                      <td className="p-2 border">{array.azimuth_deg}°</td>
                      <td className="p-2 border">
                        {result ? (result.P_pv_W / 1000).toFixed(2) : "-"}
                      </td>
                      <td className="p-2 border">
                        {result
                          ? (result.production_Wh_day / 1000).toFixed(2)
                          : "-"}
                      </td>
                      <td className="p-2 border">
                        {result ? result.productivite.toFixed(1) : "-"}
                      </td>
                      <td className="p-2 border">{array.cell_number}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* --- BATTERY DIMENSIONNING RESULTS --- */}
      {existingBatteryConfig?.sizing &&
        !existingBatteryConfig?.sizing.error && (
          <section className="space-y-6 avoid-page-break">
            <h2 className="text-lg font-semibold border-b pb-1">
              Résultats du dimensionnement des batteries
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-muted/40 p-4 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">
                  Capacité requise
                </p>
                <p className="text-lg font-medium">
                  {(
                    (existingBatteryConfig.sizing.energie_stockage || 0) / 1000
                  ).toFixed(2)}{" "}
                  kWh
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Tension du système
                </p>
                <p className="text-lg font-medium">
                  {(existingBatteryConfig as any)?.system_voltage ??
                    existingRegulatorConfig?.sizing?.Us ??
                    "-"}{" "}
                  {(existingBatteryConfig as any)?.system_voltage ??
                  existingRegulatorConfig?.sizing?.Us
                    ? "V"
                    : ""}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Batteries en série
                </p>
                <p className="text-lg font-medium">
                  {existingBatteryConfig.sizing.batterie_serie}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Chaînes en parallèle
                </p>
                <p className="text-lg font-medium">
                  {existingBatteryConfig.sizing.batterie_parallele}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Nombre total de batteries
                </p>
                <p className="text-lg font-medium">
                  {existingBatteryConfig.sizing.number_batterie}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Capacité totale</p>
                <p className="text-lg font-medium">
                  {existingBatteryConfig.sizing.energie_batterie &&
                  existingBatteryConfig.sizing.number_batterie
                    ? (
                        (existingBatteryConfig.sizing.energie_batterie *
                          existingBatteryConfig.sizing.number_batterie) /
                        1000
                      ).toFixed(2)
                    : "-"}{" "}
                  {existingBatteryConfig.sizing.energie_batterie &&
                  existingBatteryConfig.sizing.number_batterie
                    ? "kWh"
                    : ""}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Autonomie effective
                </p>
                <p className="text-lg font-medium">
                  {existingBatteryConfig?.Nj ?? "-"}{" "}
                  {existingBatteryConfig?.Nj ? "jours" : ""}
                </p>
              </div>
            </div>

            {/* Tableau récapitulatif */}
            <table className="w-full border text-sm mt-4">
              <thead className="bg-muted/60">
                <tr>
                  <th className="p-2 text-left border">Paramètre</th>
                  <th className="p-2 text-left border">Valeur</th>
                  <th className="p-2 text-left border">Unité</th>
                </tr>
              </thead>
              <tbody>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Capacité requise</td>
                  <td className="p-2 border">
                    {(
                      (existingBatteryConfig.sizing.energie_stockage || 0) /
                      1000
                    ).toFixed(2)}
                  </td>
                  <td className="p-2 border">kWh</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Tension du système</td>
                  <td className="p-2 border">
                    {(existingBatteryConfig as any)?.system_voltage ??
                      existingRegulatorConfig?.sizing?.Us ??
                      "-"}
                  </td>
                  <td className="p-2 border">V</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Batteries en série</td>
                  <td className="p-2 border">
                    {existingBatteryConfig.sizing.batterie_serie}
                  </td>
                  <td className="p-2 border">—</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Chaînes en parallèle</td>
                  <td className="p-2 border">
                    {existingBatteryConfig.sizing.batterie_parallele}
                  </td>
                  <td className="p-2 border">—</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Nombre total de batteries</td>
                  <td className="p-2 border">
                    {existingBatteryConfig.sizing.number_batterie}
                  </td>
                  <td className="p-2 border">—</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Capacité totale</td>
                  <td className="p-2 border">
                    {existingBatteryConfig.sizing.energie_batterie &&
                    existingBatteryConfig.sizing.number_batterie
                      ? (
                          (existingBatteryConfig.sizing.energie_batterie *
                            existingBatteryConfig.sizing.number_batterie) /
                          1000
                        ).toFixed(2)
                      : "-"}
                  </td>
                  <td className="p-2 border">kWh</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Autonomie effective</td>
                  <td className="p-2 border">
                    {existingBatteryConfig?.Nj ?? "-"}
                  </td>
                  <td className="p-2 border">jours</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}

      {/* --- REGULATOR DIMENSIONING RESULTS --- */}
      {existingRegulatorConfig?.sizing &&
        !existingRegulatorConfig?.sizing.error && (
          <section className="space-y-6 avoid-page-break">
            <h2 className="text-lg font-semibold border-b pb-1">
              Résultats du dimensionnement des régulateurs
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-muted/40 p-4 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">
                  Puissance totale du champ PV
                </p>
                <p className="text-lg font-medium">
                  {existingRegulatorConfig.sizing.Ppv?.toFixed(2)} W
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Tension du système
                </p>
                <p className="text-lg font-medium">
                  {existingRegulatorConfig.sizing.Us} V
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Courant de régulation
                </p>
                <p className="text-lg font-medium">
                  {existingRegulatorConfig.sizing.Ireg} A
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Nombre de régulateurs
                </p>
                <p className="text-lg font-medium">
                  {existingRegulatorConfig.sizing.Nreg}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Courant total de régulation
                </p>
                <p className="text-lg font-medium">
                  {existingRegulatorConfig.sizing.Ireg_total} A
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Courant max par régulateur
                </p>
                <p className="text-lg font-medium">
                  {existingRegulatorConfig.sizing.courant_charge_max_regulateur}{" "}
                  A
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Tension nominale de régulation
                </p>
                <p className="text-lg font-medium">
                  {existingRegulatorConfig.sizing.Ureg} V
                </p>
              </div>
            </div>

            {/* Tableau récapitulatif (facultatif, pour style “rapport”) */}
            <table className="w-full border text-sm mt-4">
              <thead className="bg-muted/60">
                <tr>
                  <th className="p-2 text-left border">Paramètre</th>
                  <th className="p-2 text-left border">Valeur</th>
                  <th className="p-2 text-left border">Unité</th>
                </tr>
              </thead>
              <tbody>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Puissance PV totale</td>
                  <td className="p-2 border">
                    {existingRegulatorConfig.sizing.Ppv?.toFixed(2)}
                  </td>
                  <td className="p-2 border">W</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Tension du système</td>
                  <td className="p-2 border">
                    {existingRegulatorConfig.sizing.Us}
                  </td>
                  <td className="p-2 border">V</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Courant total de régulation</td>
                  <td className="p-2 border">
                    {existingRegulatorConfig.sizing.Ireg_total}
                  </td>
                  <td className="p-2 border">A</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Courant max par régulateur</td>
                  <td className="p-2 border">
                    {
                      existingRegulatorConfig.sizing
                        .courant_charge_max_regulateur
                    }
                  </td>
                  <td className="p-2 border">A</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Nombre de régulateurs</td>
                  <td className="p-2 border">
                    {existingRegulatorConfig.sizing.Nreg}
                  </td>
                  <td className="p-2 border">—</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Tension nominale de régulation</td>
                  <td className="p-2 border">
                    {existingRegulatorConfig.sizing.Ureg}
                  </td>
                  <td className="p-2 border">V</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}

      {/* --- INVERTER DIMENSIONNING RESULTS --- */}
      {existingInverterConfig?.dimensionnement &&
        !existingInverterConfig?.dimensionnement.error && (
          <section className="space-y-6 avoid-page-break">
            <h2 className="text-lg font-semibold border-b pb-1">
              Résultats du dimensionnement des onduleurs
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-muted/40 p-4 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">
                  Puissance crête totale
                </p>
                <p className="text-lg font-medium">
                  {existingInverterConfig.dimensionnement.parametres.puissanceCreteTotale?.toFixed(
                    2
                  )}{" "}
                  W
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Tension de string
                </p>
                <p className="text-lg font-medium">
                  {existingInverterConfig.dimensionnement.parametres.vString?.toFixed(
                    2
                  )}{" "}
                  V
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Tension MPPT de string
                </p>
                <p className="text-lg font-medium">
                  {existingInverterConfig.dimensionnement.parametres.vMpptString?.toFixed(
                    2
                  )}{" "}
                  V
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Courant total</p>
                <p className="text-lg font-medium">
                  {existingInverterConfig.dimensionnement.parametres.iTotal?.toFixed(
                    2
                  )}{" "}
                  A
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Nombre d’orientations
                </p>
                <p className="text-lg font-medium">
                  {
                    existingInverterConfig?.dimensionnement.parametres
                      .nbOrientations
                  }
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Modules en série par string
                </p>
                <p className="text-lg font-medium">
                  {
                    existingInverterConfig?.dimensionnement.parametres
                      .nbModulesSerie
                  }
                </p>
              </div>
            </div>

            {/* Tableau récapitulatif */}
            <table className="w-full border text-sm mt-4">
              <thead className="bg-muted/60">
                <tr>
                  <th className="p-2 text-left border">Paramètre</th>
                  <th className="p-2 text-left border">Valeur</th>
                  <th className="p-2 text-left border">Unité</th>
                </tr>
              </thead>
              <tbody>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Puissance crête totale</td>
                  <td className="p-2 border">
                    {existingInverterConfig.dimensionnement.parametres.puissanceCreteTotale?.toFixed(
                      2
                    )}
                  </td>
                  <td className="p-2 border">W</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Tension de string</td>
                  <td className="p-2 border">
                    {existingInverterConfig.dimensionnement.parametres.vString?.toFixed(
                      2
                    )}
                  </td>
                  <td className="p-2 border">V</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Tension MPPT de string</td>
                  <td className="p-2 border">
                    {existingInverterConfig.dimensionnement.parametres.vMpptString?.toFixed(
                      2
                    )}
                  </td>
                  <td className="p-2 border">V</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Courant total</td>
                  <td className="p-2 border">
                    {existingInverterConfig.dimensionnement.parametres.iTotal?.toFixed(
                      2
                    )}
                  </td>
                  <td className="p-2 border">A</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Nombre d’orientations</td>
                  <td className="p-2 border">
                    {
                      existingInverterConfig.dimensionnement.parametres
                        .nbOrientations
                    }
                  </td>
                  <td className="p-2 border">—</td>
                </tr>
                <tr className="hover:bg-muted/30">
                  <td className="p-2 border">Modules en série par string</td>
                  <td className="p-2 border">
                    {
                      existingInverterConfig.dimensionnement.parametres
                        .nbModulesSerie
                    }
                  </td>
                  <td className="p-2 border">—</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}
    </Card>
  );
}
