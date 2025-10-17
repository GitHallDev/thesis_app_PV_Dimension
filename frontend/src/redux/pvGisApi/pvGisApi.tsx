import { baseApi } from "../baseApi/baseApi";

const pvGisApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    seriesCalc: builder.query({
      query: ({
        latitude,
        longitude,
        startYear,
        endYear,
        angle,
        aspect,
        outputformat = "json",
      }) => ({
        url: `api/pvgis/seriescalc`,
        params: {
          lat: latitude,
          lon: longitude,
          startyear: startYear,
          endyear: endYear,
          angle: angle,
          aspect: aspect,
          outputformat: outputformat,
        },
      }),
      providesTags: [{ type: "SeriesCalc", id: "SERIES_CALC" }],
    }),
    pvCalc: builder.query({
      query: ({
        latitude,
        longitude,
        angle,
        aspect,
        loss,
        peakpower,
        outputformat = "json",
      }) => ({
        url: `api/pvgis/pvCalc`,
        params: {
          lat: latitude,
          lon: longitude,
          angle: angle,
          aspect: aspect,
          loss: loss,
          peakpower: peakpower,
          outputformat: outputformat,
        },
      }),
      providesTags: [{ type: "PvCalc", id: "PV_CALC" }],
    }),
  }),
});

export const {
  useSeriesCalcQuery,
  useLazySeriesCalcQuery,
  usePvCalcQuery,
  useLazyPvCalcQuery,
} = pvGisApi;
