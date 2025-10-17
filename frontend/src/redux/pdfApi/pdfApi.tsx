import { baseApi } from "../baseApi/baseApi";

export const pdfApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    generatePDF: builder.mutation({
      query: ({ id_project, payload }: { id_project: string; payload: any }) => ({
        url: `api/pdf/generatePDF/${id_project}`,
        method: "POST",
        body: { html: payload },
        responseHandler: async (response:any) => response.blob(), // ✅ Ici le point clé
      }),
      //   invalidatesTags: () => [
      //     "User",
      //     "Project",
      //     "SeriesCalc",
      //     "PvCalc",
      //     "Configuration",
      //     "ConsommationProfile",
      //     "PvFields",
      //     "PvArrays",
      //     "BatteryConfig",
      //     "RegulatorConfig",
      //     "InverterConfig",
      //   ],
    }),
  }),
});

export const { useGeneratePDFMutation } = pdfApi;
