import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import batterieComponentApi from "./batterieComponentApi";

// À adapter selon ta structure de données
import { type TableData } from "@/components_manage/batterieComponent/columns";

interface BatterieState {
  items: TableData[];
}

const initialState: BatterieState = {
  items: [],
};

const batterieComponentSlice = createSlice({
  name: "batterieComponent",
  initialState,
  reducers: {
    // Ajoute ici des reducers manuels si besoin
  },
  extraReducers: (builder) => {
    // getAll
    builder.addMatcher(
      batterieComponentApi.endpoints.getAllBatterieComponentByOwner
        .matchFulfilled,
      (state, { payload }) => {
        state.items = payload.data;
      }
    );

    // create
    builder.addMatcher(
      batterieComponentApi.endpoints.createBatterieComponent.matchFulfilled,
      (state, { payload }) => {
        state.items.push(payload.data);
      }
    );

    // update
    builder.addMatcher(
      batterieComponentApi.endpoints.updateBatterieComponent.matchFulfilled,
      (state, { payload }) => {
        const index = state.items.findIndex((c) => c.id === payload.data.id);
        if (index >= 0) {
          state.items[index] = payload.data;
        }
      }
    );

    // delete
    builder.addMatcher(
      batterieComponentApi.endpoints.deleteBatterieComponent.matchFulfilled,
      (state, { meta }) => {
        const id = meta.arg.originalArgs as string;
        state.items = state.items.filter((c) => c.id !== id);
      }
    );
  },
});

export const {} = batterieComponentSlice.actions;

export default batterieComponentSlice.reducer;
