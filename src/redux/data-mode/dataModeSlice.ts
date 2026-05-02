import { createSlice } from '@reduxjs/toolkit';

export interface DataModeState {
  useMockData: boolean;
}

const initialState: DataModeState = {
  // Force real backend mode for the whole app.
  useMockData: false,
};

const dataModeSlice = createSlice({
  name: 'dataMode',
  initialState,
  reducers: {
    toggleDataMode: (state: DataModeState) => {
      state.useMockData = false;
    },
    setDataMode: (state: DataModeState) => {
      state.useMockData = false;
    },
    enableMockData: (state: DataModeState) => {
      state.useMockData = false;
    },
    enableRealData: (state: DataModeState) => {
      state.useMockData = false;
    },
  },
});

export const { toggleDataMode, setDataMode, enableMockData, enableRealData } =
  dataModeSlice.actions;

export default dataModeSlice.reducer;
