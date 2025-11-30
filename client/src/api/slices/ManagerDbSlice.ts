// features/leave/leaveSlice.js
import { createSlice } from '@reduxjs/toolkit';
import type { Employee, LeaveRequest } from '../apiTypes';

interface ManagerDbState {
    managerView: string,
    status:string
  

  }
const initialState :ManagerDbState = {
  //   teamList
//teamRequests
  managerView : 'dashboard', 
  status : "",

  
};

const ManagerDbSlice = createSlice({
  name: 'ManagerDb',
  initialState,
  reducers: {
    setManagerView: (state, action) => {
      state.managerView = action.payload;
    },
    
    setStatus: (state, action) => {
      state.status = action.payload;
    },
  },
});

export const {setManagerView ,setStatus} = ManagerDbSlice.actions;

export default ManagerDbSlice.reducer;