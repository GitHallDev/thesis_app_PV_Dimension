import { baseApi } from "../baseApi/baseApi";

export const regulatorApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getRegulatorConfig: builder.query({
            query: (configId) => ({
                url: `/api/dimensionning/${configId}/regulateur`,
                method: "GET",
            }),
            providesTags: (result, error, configId) => [{ type: "RegulatorConfig", id: configId }],
        }),
        saveRegulatorConfig: builder.mutation({
            query: (payload: any) => ({
                url: `/api/dimensionning/${payload.configId}/saveRegulator`,
                method: "POST",
                body: payload,
            }),
            invalidatesTags: (result, error, payload) => [{ type: "RegulatorConfig", id: payload.configId }],
        }),
        designAllocationRegulator: builder.mutation({
            query: (payload: any) => ({
                url: `/api/dimensionning/${payload.configId}/designRegulator`,
                method: "POST",
                body: payload,
            }),
            invalidatesTags: (result, error, payload) => [{ type: "RegulatorConfig", id: payload.configId }],
        })
    })
});

export const {
    useGetRegulatorConfigQuery,
    useSaveRegulatorConfigMutation,
    useDesignAllocationRegulatorMutation,
} = regulatorApi;