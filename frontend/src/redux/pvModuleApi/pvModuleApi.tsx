import { baseApi } from "../baseApi/baseApi";

export const pvModuleApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getPvFields: builder.query({
            query: (configId) => ({
                url: `/api/dimensionning/${configId}/pv_fields`,
                method: "GET",
            }),
            providesTags: (result, error, configId) => [{ type: "PvFields", id: configId }],
        }),
        getPvArrays: builder.query({
            query: (configId) => ({
                url: `/api/dimensionning/${configId}/pv_arrays`,
                method: "GET",
            }),
            providesTags: (result, error, configId) => [{ type: "PvArrays", id: configId }],
        }),
        savePvArrays: builder.mutation({
            query: (payload: any) => ({
                url: `/api/dimensionning/${payload.configId}/pv_arrays`,
                method: "POST",
                body: payload,
            }),
            invalidatesTags: (result, error, payload) => [{ type: "PvArrays", id: payload.configId }],
        }),
        designAllocationPv: builder.mutation({
            query: (payload: any) => ({
                url: `/api/dimensionning/${payload.configId}/design_allocation_pv`,
                method: "POST",
                body: payload,
            }),
            // invalidatesTags: (result, error, payload) => [
            //     { type: "PvFields", id: payload.configId },
            //     { type: "PvArrays", id: payload.configId }
            // ],
        })
    })
});

export const {
    useGetPvFieldsQuery,
    useGetPvArraysQuery,
    useSavePvArraysMutation,
    useDesignAllocationPvMutation,
} = pvModuleApi;