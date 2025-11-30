// src/api/selectors/employeeSelectors.ts
import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectEmployeeData = createSelector(
  [(state: RootState) => state.sharedApi.queries],
  (queries) => {
    return {
      getLeaveBalance: (employeeId: string): number => {
        const queryKey = `getLeaveBalance("${employeeId}")`;
        const result = queries[queryKey];

        // Ensure data is a number
        return typeof result?.data === 'number' ? result.data : 0;
      },

      getPaidLeavesTaken: (employeeId: string): number => {
        const queryKey = `getPaidLeavesTaken("${employeeId}")`;
        const result = queries[queryKey];
        return typeof result?.data === 'number' ? result.data : 0;
      },

      getUnpaidLeavesTaken: (employeeId: string): number => {
        const queryKey = `getUnpaidLeavesTaken("${employeeId}")`;
        const result = queries[queryKey];
        return typeof result?.data === 'number' ? result.data : 0;
      },
    };
  }
);