import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { userApi } from "./userApi";


interface UserState {
  items: any[];
}

const initialState: UserState = {
  items: [],
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    // Ajoute ici des reducers manuels si besoin
  },
  extraReducers: (builder) => {
    // getAll
    builder.addMatcher(
      userApi.endpoints.getAllUsers.matchFulfilled,
      (state, { payload }) => {
        state.items = payload.data;
      }
    );

    // changeUserStatus
    builder.addMatcher(
      userApi.endpoints.changeUserStatus.matchFulfilled,
      (state, { payload }) => {
        const index = state.items.findIndex((c) => c.id === payload.data.id);
        if (index >= 0) {
          state.items[index] = payload.data;
        }
      }
    );
  },
});

export default userSlice.reducer;
