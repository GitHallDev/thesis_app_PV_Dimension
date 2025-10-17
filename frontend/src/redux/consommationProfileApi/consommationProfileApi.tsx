import { baseApi } from "../baseApi/baseApi";

export const consommationProfileApi=baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getConsommationProfileByConfiguration:builder.query({
            query:(configId)=>({
                url:`/api/dimensionning/${configId}/load_profil_dimension`,
                method:"GET",
            }),
             // On "tag" la réponse avec un identifiant unique (ici configId)
            providesTags: (result, error, configId) => [{ type: "ConsommationProfile", id: configId }],
        }),
        saveConsommationProfile:builder.mutation({
            query:(payload:any)=> ({
                url:`/api/dimensionning/${payload.configId}/save_profil_consommation`,
                method:"POST",
                body:payload,
            }),
            // Quand on sauvegarde, on invalide le cache lié au configId
            invalidatesTags: (result, error, payload) => [{ type: "ConsommationProfile", id: payload.configId }],
        })
    })
})

export const {
    useGetConsommationProfileByConfigurationQuery,
    useSaveConsommationProfileMutation,
}=consommationProfileApi;