import { createApi } from "@reduxjs/toolkit/query/react";
import { baseApi } from "../baseApi/baseApi";

export interface Configuration {
  id?: string | null;
  project_id: string;
  name: string;
  description?: string;
  system_voltage: number;
  based_on_configuration_id?: string | null;
  status: "draft" | "ready" | "queued" | "running" | "succeeded" | "failed" | "archived";
  is_baseline: boolean;
  type: "off-grid" | "grid-tied";
  version: number;
  locked_at?: string | null;
  locked_by?: string | null;
  createdAt?: string;
  updated_at?: string;
}

export const configurationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getConfigurationsByProject: builder.query({
      query: (projectId) => ({
        url: `/api/configuration/projects/${projectId}/configurations`,
        method: "GET",
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }: { id: string }) => ({
                type: "Configuration" as const,
                id,
              })),
              { type: "Configuration", id: "LIST" },
            ]
          : [{ type: "Configuration", id: "LIST" }],
    }),
    getConfiguration: builder.query<Configuration, string>({
      query: (id) => ({
        url: `/api/configuration/configurations/${id}`,
        method: "GET",
      }),
      providesTags: (result, error, id) => [{ type: "Configuration", id }],
    }),
    createConfiguration: builder.mutation<Configuration, Partial<Configuration>>({
      query: (payload) => ({
        url: `/api/configuration/projects/${payload.project_id}/configurations`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [{ type: "Configuration", id: "LIST" }],
    }),
    updateConfiguration: builder.mutation<
      Configuration,
      Partial<Configuration> & { id: string }
    >({
      query: (payload) => ({
        url: `/api/configuration/configurations/${payload.id}`,
        method: "PATCH",
        body: payload,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "Configuration", id },
        { type: "Configuration", id: "LIST" },
      ],
    }),
    // lockConfiguration: builder.mutation<Configuration, string>({
    //   query: (id) => ({
    //     url: `/api/configuration/configurations/${id}/lock`,
    //     method: "POST",
    //   }),
    //   invalidatesTags: (result, error, id) => [
    //     { type: "Configuration", id },
    //     { type: "Configuration", id: "LIST" },
    //   ],
    // }),
    duplicateConfiguration: builder.mutation<Configuration, string>({
      query: (id) => ({
        url: `/api/configuration/configurations/${id}/duplicate`,
        method: "POST",
      }),
      invalidatesTags: [{ type: "Configuration", id: "LIST" }],
    }),
    archiveConfiguration: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/configuration/configurations/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "Configuration", id },
        { type: "Configuration", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetConfigurationsByProjectQuery,
  useGetConfigurationQuery,
  useCreateConfigurationMutation,
  useUpdateConfigurationMutation,
  // useLockConfigurationMutation,
  useDuplicateConfigurationMutation,
  useArchiveConfigurationMutation,
} = configurationApi;
