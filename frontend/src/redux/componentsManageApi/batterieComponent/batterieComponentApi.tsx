import { baseApi } from "../../baseApi/baseApi";

const batterieComponentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createBatterieComponent: builder.mutation({
      query: (payload: any) => ({
        url: `/api/batterie/create`,
        method: "POST",
        body: payload,
      }),
    }),
    getBatterieComponent: builder.query({
      query: (id: string) => ({
        url: `/api/batterie/get/${id}`,
        method: "GET",
      }),
    }),
    updateBatterieComponent: builder.mutation({
      query: (payload: any) => ({
        url: `/api/batterie/update/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
    }),
    deleteBatterieComponent: builder.mutation({
      query: (id: string) => ({
        url: `/api/batterie/delete/${id}`,
        method: "DELETE",
      }),
    }),
    getAllBatterieComponentByOwner: builder.query({
      query: () => ({
        url: `/api/batterie/getAllByOwner`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  useCreateBatterieComponentMutation,
  useGetBatterieComponentQuery,
  useGetAllBatterieComponentByOwnerQuery,
  useLazyGetAllBatterieComponentByOwnerQuery,
  useLazyGetBatterieComponentQuery,
  useUpdateBatterieComponentMutation,
  useDeleteBatterieComponentMutation,
} = batterieComponentApi;

export default batterieComponentApi;
