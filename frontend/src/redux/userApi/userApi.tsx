import { baseApi } from "../baseApi/baseApi";

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllUsers: builder.query<any, void>({
      query: () => ({
        url: "/api/admin/users",
        method: "GET",
      }),
      providesTags: (result, error, payload) =>
        result?.data?.map((item: any) => ({ type: "User", id: item.id })) || [],
    }),

    changeUserStatus: builder.mutation({
      query: (id) => ({
        url: `/api/admin/users/${id}/status`,
        method: "PUT",
      }),
      invalidatesTags: (result, error, payload) => [
        { type: "User", id: payload.id },
      ],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useLazyGetAllUsersQuery,
  useChangeUserStatusMutation,
} = userApi;
