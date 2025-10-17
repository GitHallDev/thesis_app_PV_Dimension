import { baseApi } from "../baseApi/baseApi";

export const batteryApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getBatteryConfig: builder.query({
            query: (configId) => ({
                url: `/api/dimensionning/${configId}/batterie`,
                method: "GET",
            }),
            providesTags: (result, error, configId) => [{ type: "BatteryConfig", id: configId }],
        }),
        saveBatteryConfig: builder.mutation({
            query: (payload: any) => ({
                url: `/api/dimensionning/${payload.configId}/saveBatterie`,
                method: "POST",
                body: payload,
            }),
            invalidatesTags: (result, error, payload) => [{ type: "BatteryConfig", id: payload.configId }],
        }),
        designAllocationBattery: builder.mutation({
            query: (payload: any) => ({
                url: `/api/dimensionning/${payload.configId}/designBatterie`,
                method: "POST",
                body: payload,
            }),
            invalidatesTags: (result, error, payload) => [{ type: "BatteryConfig", id: payload.configId }],
        })
    })
});

export const {
    useGetBatteryConfigQuery,
    useSaveBatteryConfigMutation,
    useDesignAllocationBatteryMutation,
} = batteryApi;