import { configureStore } from '@reduxjs/toolkit';
import { sharedApi } from '.';
import leaveReducer from './slices/leaveslice';
import hrDbReducer from './slices/HRDbSlice';
import managerDbReducer from './slices/ManagerDbSlice';

export const store = configureStore({
  reducer: {
    [sharedApi.reducerPath]: sharedApi.reducer,
    leave: leaveReducer,
    hrDb: hrDbReducer,
    managerDb : managerDbReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(sharedApi.middleware), 
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;