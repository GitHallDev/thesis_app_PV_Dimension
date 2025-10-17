import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { setHeaders } from "./baseApiPath";
import { api_path } from "../../environement";
import baseQueryWithInterceptor from "./baseApiWithInterceptor";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: baseQueryWithInterceptor,
  // keepUnusedDataFor: 30, // 30 s durée de mise en cache des données non utilisées
  tagTypes: [
    "User",
    "Project",
    "SeriesCalc",
    "PvCalc",
    "Configuration",
    "ConsommationProfile",
    "PvFields",
    "PvArrays",
    "BatteryConfig",
    "RegulatorConfig",
    "InverterConfig",
  ], // 👈 très important
  endpoints: () => ({}),
});
