// features/leave/leaveSlice.js
import { createSlice } from '@reduxjs/toolkit';
import type { LeaveRequest } from '../apiTypes';

interface LeaveState {
    currentLeaveReq: LeaveRequest | null;
    showLeaveForm: boolean;
  }
const initialState :LeaveState = {
  currentLeaveReq: null, 
  // for Leave Req Form , while editing..
  showLeaveForm: false,
};

const leaveSlice = createSlice({
  name: 'leave',
  initialState,
  reducers: {
    setCurrentLeaveReq: (state, action) => {
      state.currentLeaveReq = action.payload;
    },
    setShowLeaveForm: (state, action) => {
      state.showLeaveForm = action.payload;
    },
  },
});

export const { setCurrentLeaveReq, setShowLeaveForm } = leaveSlice.actions;

export default leaveSlice.reducer;