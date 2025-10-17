import { baseApi } from "../baseApi/baseApi";

export const inverterApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getInverterConfig: builder.query({
            query: (configId) => ({
                url: `/api/dimensionning/${configId}/inverter`,
                method: "GET",
            }),
            providesTags: (result, error, configId) => [{ type: "InverterConfig", id: configId }],
        }),
        saveInverterConfig: builder.mutation({
            query: (payload: any) => ({
                url: `/api/dimensionning/${payload.configId}/saveInverter`,
                method: "POST",
                body: payload,
            }),
            invalidatesTags: (result, error, payload) => [{ type: "InverterConfig", id: payload.configId }],
        }),
        designAllocationInverter: builder.mutation({
            query: (payload: any) => ({
                url: `/api/dimensionning/${payload.configId}/designInverter`,
                method: "POST",
                body: payload,
            }),
            invalidatesTags: (result, error, payload) => [{ type: "InverterConfig", id: payload.configId }],
        })
    })
});

export const {
    useGetInverterConfigQuery,
    useSaveInverterConfigMutation,
    useDesignAllocationInverterMutation,
} = inverterApi;
