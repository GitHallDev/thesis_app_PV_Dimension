import { baseApi } from "../baseApi/baseApi";
import { setHeaders } from "../baseApi/baseApiPath";

const projectApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createProject: builder.mutation({
      query: (payload: any) => ({
        url: `/api/project/create`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Project"],
    }),
    getProject: builder.query({
      query: (id: string) => ({
        url: `/api/project/get/${id}`,
        method: "GET",
      }),
    }),
    updateProject: builder.mutation({
      query: (payload: any) => ({
        url: `/api/project/update/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Project"],
      // vide le cache
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        await queryFulfilled;
        dispatch(baseApi.util.resetApiState());
      },
    }),
    uploadProjectProfil: builder.mutation({
      query: (payload: any) => ({
        url: "/api/uploads/project_profile",
        method: "POST",
        formData: true,
        body: payload,
      }),
      invalidatesTags: ["Project"],
    }),
    deleteProject: builder.mutation({
      query: (id: string) => ({
        url: `/api/project/delete/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Project"],
    }),
    getAllProjectByOwner: builder.query({
      query: () => ({
        url: `/api/project/getAllByOwner`,
        method: "GET",
      }),
    }),
    updateProjectStatus: builder.mutation({
      query: (payload: any) => ({
        url: `/api/project/updateStatus/${payload.id}`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Project"],
    }),
  }),
});

export const {
  useCreateProjectMutation,
  useGetProjectQuery,
  useGetAllProjectByOwnerQuery,
  useLazyGetAllProjectByOwnerQuery,
  useLazyGetProjectQuery,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useUploadProjectProfilMutation,
  useUpdateProjectStatusMutation,
} = projectApi;

export default projectApi;
