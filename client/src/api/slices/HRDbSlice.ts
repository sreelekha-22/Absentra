// features/leave/leaveSlice.js
import { createSlice } from '@reduxjs/toolkit';
import type { Employee, LeaveRequest } from '../apiTypes';

interface HrDbState {
  view: string,
  status: string,
  currentEmployeeInForm:Employee | null,
  showEmployeeFormInDb: boolean,
  showEmployeeFormInList: boolean,

  }
const initialState :HrDbState = {
  view : 'dashboard', 
  status: "",
  currentEmployeeInForm : null,
  showEmployeeFormInDb: false,
  showEmployeeFormInList: false,
};

const HRDbSlice = createSlice({
  name: 'hrDb',
  initialState,
  reducers: {
    setView: (state, action) => {
      state.view = action.payload;
    },
    setHRStatus: (state, action) => {
      state.status = action.payload;
    },
    setcurrentEmployeeInForm: (state, action) => {
      state.currentEmployeeInForm = action.payload;
    },
    setshowEmployeeFormInDb: (state, action) => {
      state.showEmployeeFormInDb = action.payload;
    },
    setshowEmployeeFormInList: (state, action) => {
      state.showEmployeeFormInList = action.payload;
    },
  },
});

export const { setView,setHRStatus,setcurrentEmployeeInForm,setshowEmployeeFormInDb, setshowEmployeeFormInList} = HRDbSlice.actions;

export default HRDbSlice.reducer;