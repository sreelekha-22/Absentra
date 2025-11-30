import React, { useEffect, useState } from "react";
import { nanoid } from "nanoid";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./LeaveRequestForm.css";
import { useGetLeaveRequestsByEIDQuery, useSubmitLeaveRequestMutation, useUpdateLeaveRequestMutation } from "../../../api/leaveEndpoints";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import {  LeaveRequestStatus, type LeaveRequest } from "../../../api/apiTypes";
import { setCurrentLeaveReq, setShowLeaveForm } from '../../../api/slices/leaveslice';
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../api/store";

import {
  useGetLeaveBalanceQuery,
  useUpdateLeaveBalanceMutation,
  useGetPaidLeavesTakenQuery,
  useUpdatePaidLeavesTakenMutation,
  useGetUnpaidLeavesTakenQuery,
  useUpdateUnpaidLeavesTakenMutation,
} from "../../../api/employeeEndpoints";


/**
 * Leave Request Form Component
 * @component
 * @description A form component for submitting and editing leave requests.
 * Handles both creation and editing of leave requests with date validation,
 * leave balance calculations, and conflict detection.
 * @returns {JSX.Element} A modal form for leave requests
 *
 * @example
 * <LeaveRequestForm />
 */

const LeaveRequestForm = (
 ) => {
  const currentUser = getCurrentUser();
const employeeId = currentUser?.id;

// Queries
const { data: leaveBalance = 0 } = useGetLeaveBalanceQuery(employeeId);
const { data: paidLeavesTaken = 0 } = useGetPaidLeavesTakenQuery(employeeId);
const { data: unpaidLeavesTaken = 0 } = useGetUnpaidLeavesTakenQuery(employeeId);

// Mutations
const [updateLeaveBalance] = useUpdateLeaveBalanceMutation();
const [updatePaidLeavesTaken] = useUpdatePaidLeavesTakenMutation();
const [updateUnpaidLeavesTaken] = useUpdateUnpaidLeavesTakenMutation();



const dispatch = useDispatch();
const { currentLeaveReq , showLeaveForm } = useSelector((state : RootState) => state.leave);

  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const [leaveType, setLeaveType] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [notifyTeam, setNotifyTeam] = useState<string>("");

  const [dateError, setDateError] = useState<string | null>(null);

  const [submitLeaveRequest] = useSubmitLeaveRequestMutation();
  const [ updateLeaveRequest ]= useUpdateLeaveRequestMutation();

  const handleSetCurrentLeaveReq = (data:LeaveRequest|null) => {
    dispatch(setCurrentLeaveReq(data));
  };

  const handleSetShowForm = (show : boolean) => {
    dispatch(setShowLeaveForm(show));
  };



  useEffect(() => {
    if (currentLeaveReq) {
      setStartDate(new Date(currentLeaveReq.startDate));
      setEndDate(new Date(currentLeaveReq.endDate));
      setLeaveType(currentLeaveReq.leaveType || "");
      setReason(currentLeaveReq.reason || "");
      // setNotifyTeam(currentLeaveReq.notifyTeam || "");
    } else {
      resetForm();
    }
  }, [currentLeaveReq]);


   /**
   * @description Checks for overlapping leave dates with existing approved/pending requests
   * @function
   * @param {Date | null} start - Start date
   * @param {Date | null} end - End date
   */
  const checkForOverlappingLeaves = (start: Date | null, end: Date | null) => {
    if (!start || !end) return;
  
    const newStart = normalizeDate(start);
    const newEnd = normalizeDate(end);
  
    // Filter only approved/pending requests, skip current edit
    const relevantRequests = userLeaveRequests.filter(
      (req) =>
        req.status && ["APPROVED", "PENDING"].includes(req.status) &&
        (!currentLeaveReq || req.id !== currentLeaveReq.id)
    );
  
    const hasOverlap = relevantRequests.some((req) => {
      const reqStart = normalizeDate(new Date(req.startDate));
      const reqEnd = normalizeDate(new Date(req.endDate));
      return isDateOverlap(newStart, newEnd, reqStart, reqEnd);
    });
  
    if (hasOverlap) {
      setDateError("Selected dates conflict with an existing approved or pending leave.");
      // Optionally show an alert too
      // alert("Selected dates conflict with existing leave.");
    } else {
      setDateError(null);
    }
  };



 /**
   * @description Handles date range selection changes
   * @function
   * @param {[Date | null, Date | null]} dates - Selected date range
   */
  const handleDateChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
  
    // Clear error on new selection
    setDateError(null);
  
    // Check for overlaps immediately
    checkForOverlappingLeaves(start, end);
  };
  const resetForm = () => {
    setStartDate(null);
    setEndDate(null);
    setLeaveType("");
    setReason("");
    setNotifyTeam("");
  };

 

  function getDayDifference(date1: Date, date2: Date): number {
    // Make copies to avoid mutating original dates
    const startDate = new Date(date1);
    const endDate = new Date(date2);
  
    // Reset time to midnight to ensure correct day diff
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
  
    // Calculate difference in time (ms)
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  
    // Convert to days
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
    // Add 1 to include both start and end days
    return diffDays + 1;
  }

  const { data: userLeaveRequests = [] } = useGetLeaveRequestsByEIDQuery(employeeId);

    /**
   * @description Normalizes a date by setting time to midnight
   * @function
   * @param {Date} date - Date to normalize
   * @returns {Date} Normalized date
   */
  
  const normalizeDate = (date: Date): Date => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0); // Set time to midnight to avoid false negatives due to time
    return d;
  };
  

  /**
   * @description Checks if two date ranges overlap
   * @function
   * @param {Date} newStart - Start of new range
   * @param {Date} newEnd - End of new range
   * @param {Date} existingStart - Start of existing range
   * @param {Date} existingEnd - End of existing range
   * @returns {boolean} True if ranges overlap
   */
  const isDateOverlap = (
    newStart: Date,
    newEnd: Date,
    existingStart: Date,
    existingEnd: Date
  ): boolean => {
    return newStart <= existingEnd && newEnd >= existingStart;
  };

  
  /**
   * @description Handles form submission with validation and leave processing
   * @function
   * @param {React.FormEvent} e - Form submission event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!startDate || !endDate || !leaveType || !reason) {
      alert("Please fill in all required fields.");
      return;
    }
  
    const dayDifference = getDayDifference(startDate, endDate);
  
    if (dayDifference <= 0) {
      alert("Please select a valid date range.");
      return;
    }
  
    const baseLeaveRequest = {
      employeeId: currentUser?.id,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      reason,
      leaveType,
      createdAt: new Date().toISOString(),
      status: LeaveRequestStatus.PENDING,
      approvedBy: "No action taken yet"
    };
  
    try {
      if (currentLeaveReq && currentLeaveReq.id) {
        // EDIT MODE
  
        const prevStartDate = new Date(currentLeaveReq.startDate);
        const prevEndDate = new Date(currentLeaveReq.endDate);
        const prevDayDiff = getDayDifference(prevStartDate, prevEndDate);
  
        let updatedPaidLeavesTaken = paidLeavesTaken;
        let updatedUnpaidLeavesTaken = unpaidLeavesTaken;
        let updatedLeaveBalance = leaveBalance;
  
        // STEP 1: Revert previous leave
        if (currentLeaveReq.leaveType === "paid") {
          updatedPaidLeavesTaken -= prevDayDiff;
          updatedLeaveBalance += prevDayDiff;
  
          await updatePaidLeavesTaken({
            eid: employeeId,
            updatedPaidLeavesTaken,
          }).unwrap();
  
          await updateLeaveBalance({
            eid: employeeId,
            newLeaveBalance: updatedLeaveBalance,
          }).unwrap();
        } else if (currentLeaveReq.leaveType === "unpaid") {
          updatedUnpaidLeavesTaken -= prevDayDiff;
  
          await updateUnpaidLeavesTaken({
            eid: employeeId,
            unpaidLeavesTaken: updatedUnpaidLeavesTaken,
          }).unwrap();
        }
  
        // STEP 2: Apply new leave
        if (leaveType === "paid") {
          updatedPaidLeavesTaken += dayDifference;
          updatedLeaveBalance -= dayDifference;
  
          await updatePaidLeavesTaken({
            eid: employeeId,
            updatedPaidLeavesTaken,
          }).unwrap();
  
          await updateLeaveBalance({
            eid: employeeId,
            newLeaveBalance: updatedLeaveBalance,
          }).unwrap();
        } else if (leaveType === "unpaid") {
          updatedUnpaidLeavesTaken += dayDifference;
  
          await updateUnpaidLeavesTaken({
            eid: employeeId,
            unpaidLeavesTaken: updatedUnpaidLeavesTaken,
          }).unwrap();
        }
  
        // STEP 3: Update the leave request itself
        const updatedLeaveRequest = {
          id: currentLeaveReq.id,
          ...baseLeaveRequest,
          status: currentLeaveReq.status,
        };
  
        await updateLeaveRequest({ id: currentLeaveReq.id, updatedReq: updatedLeaveRequest }).unwrap();
      } else {
        // CREATE MODE
  
        if (leaveType === "paid") {
          await updateLeaveBalance({
            eid: employeeId,
            newLeaveBalance: leaveBalance - dayDifference,
          }).unwrap();
  
          await updatePaidLeavesTaken({
            eid: employeeId,
            updatedPaidLeavesTaken: paidLeavesTaken + dayDifference,
          }).unwrap();
        } else if (leaveType === "unpaid") {
          await updateUnpaidLeavesTaken({
            eid: employeeId,
            unpaidLeavesTaken: unpaidLeavesTaken + dayDifference,
          }).unwrap();
        }
  
        const newLeaveRequest = {
          id: nanoid(),
          ...baseLeaveRequest,
        };
  
        await submitLeaveRequest(newLeaveRequest).unwrap();
      }
  
      // Reset form and close modal
      resetForm();
      handleSetShowForm(false);
      handleSetCurrentLeaveReq(null);
    } catch (error) {
      console.error("Failed to submit leave request", error);
      alert("Failed to submit leave request. Please try again.");
    }
  };

  const handleSubmitWithDatesCheck = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!startDate || !endDate || !leaveType || !reason) {
      alert("Please fill in all required fields.");
      return;
    }
  
    const dayDifference = getDayDifference(startDate, endDate);
  
    if (dayDifference <= 0) {
      alert("Please select a valid date range.");
      return;
    }
  
    // Normalize new start/end dates
    const newStartDate = normalizeDate(startDate);
    const newEndDate = normalizeDate(endDate);
  
    // Filter leave requests: only check APPROVED & PENDING
    const relevantRequests = userLeaveRequests.filter(
      (req) =>
        ["APPROVED", "PENDING"].includes(req.status) &&
        (!currentLeaveReq || req.id !== currentLeaveReq.id) // skip current edit
    );
  
    // Check for overlaps
    const hasOverlap = relevantRequests.some((req) => {
      const reqStart = normalizeDate(new Date(req.startDate));
      const reqEnd = normalizeDate(new Date(req.endDate));
  
      return isDateOverlap(newStartDate, newEndDate, reqStart, reqEnd);
    });
  
    if (hasOverlap) {
      alert("The selected dates conflict with an existing approved or pending leave.");
      return;
    }
  
    const baseLeaveRequest = {
      employeeId: currentUser?.id,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      reason,
      leaveType,
      createdAt: new Date().toISOString(),
      status: LeaveRequestStatus.PENDING
    };
  
    try {
      if (currentLeaveReq && currentLeaveReq.id) {
        // EDIT MODE
  
        const prevStartDate = new Date(currentLeaveReq.startDate);
        const prevEndDate = new Date(currentLeaveReq.endDate);
        const prevDayDiff = getDayDifference(prevStartDate, prevEndDate);
  
        let updatedPaidLeavesTaken = paidLeavesTaken;
        let updatedUnpaidLeavesTaken = unpaidLeavesTaken;
        let updatedLeaveBalance = leaveBalance;
  
        // STEP 1: Revert previous leave
        if (currentLeaveReq.leaveType === "paid") {
          updatedPaidLeavesTaken -= prevDayDiff;
          updatedLeaveBalance += prevDayDiff;
  
          await updatePaidLeavesTaken({
            eid: employeeId,
            updatedPaidLeavesTaken,
          }).unwrap();
  
          await updateLeaveBalance({
            eid: employeeId,
            newLeaveBalance: updatedLeaveBalance,
          }).unwrap();
        } else if (currentLeaveReq.leaveType === "unpaid") {
          updatedUnpaidLeavesTaken -= prevDayDiff;
  
          await updateUnpaidLeavesTaken({
            eid: employeeId,
            unpaidLeavesTaken: updatedUnpaidLeavesTaken,
          }).unwrap();
        }
  
        // STEP 2: Apply new leave
        if (leaveType === "paid") {
          updatedPaidLeavesTaken += dayDifference;
          updatedLeaveBalance -= dayDifference;
  
          await updatePaidLeavesTaken({
            eid: employeeId,
            updatedPaidLeavesTaken,
          }).unwrap();
  
          await updateLeaveBalance({
            eid: employeeId,
            newLeaveBalance: updatedLeaveBalance,
          }).unwrap();
        } else if (leaveType === "unpaid") {
          updatedUnpaidLeavesTaken += dayDifference;
  
          await updateUnpaidLeavesTaken({
            eid: employeeId,
            unpaidLeavesTaken: updatedUnpaidLeavesTaken,
          }).unwrap();
        }
  
        // STEP 3: Update the leave request itself
        const updatedLeaveRequest = {
          id: currentLeaveReq.id,
          ...baseLeaveRequest,
          status: currentLeaveReq.status,
        };
  
        await updateLeaveRequest({ id: currentLeaveReq.id, updatedReq: updatedLeaveRequest }).unwrap();
      } else {
        // CREATE MODE
  
        if (leaveType === "paid") {
          await updateLeaveBalance({
            eid: employeeId,
            newLeaveBalance: leaveBalance - dayDifference,
          }).unwrap();
  
          await updatePaidLeavesTaken({
            eid: employeeId,
            updatedPaidLeavesTaken: paidLeavesTaken + dayDifference,
          }).unwrap();
        } else if (leaveType === "unpaid") {
          await updateUnpaidLeavesTaken({
            eid: employeeId,
            unpaidLeavesTaken: unpaidLeavesTaken + dayDifference,
          }).unwrap();
        }
  
        const newLeaveRequest = {
          id: nanoid(),
          ...baseLeaveRequest,
        };
  
        await submitLeaveRequest(newLeaveRequest).unwrap();
      }
  
      // Reset form and close modal
      resetForm();
      handleSetShowForm(false);
      handleSetCurrentLeaveReq(null);
    } catch (error) {
      console.error("Failed to submit leave request", error);
      alert("Failed to submit leave request. Please try again.");
    }
  };
  
// let paidLeavesAvailable= currentUser.leaveBalance;
let paidLeavesAvailable= leaveBalance;


  return (
    <div className="modal-container">
      <form onSubmit={handleSubmit}>
        <div className="leave-form-items">
          <div className="r1 ">
            <h2>Apply for Leave</h2>
          </div>

          <div className="r2 c1">
            <label className="block">Select Leave Dates:</label>
            <DatePicker
              required
              selectsRange
              startDate={startDate}
              endDate={endDate}
              onChange={handleDateChange}
              placeholderText="Select start and end date"
              isClearable={true}
              className="date-picker medium"
              dateFormat="dd/MM/yy"
            />
            {dateError && <p style={{ color: 'red', fontSize: '0.85em' }}>{dateError}</p>}
          </div>
          <div className="r3 c1">
            <label className="block" htmlFor="leaveType">
              Leave Type:
            </label>
            <select
              id="leaveType"
              name="leaveType"
              className="leave-select medium"
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              required
            >
              <option value="" disabled>
                -- Select Leave Type --
              </option>
              <option value="unpaid">
                Unpaid Leave – Infinite days available
              </option>
              <option value="bereavement">
                Bereavement Leave – 0 days available
              </option>
              <option value="maternity">
                Maternity Leave – 182 days available
              </option>
              <option value="paid">
               Total Available Balance -{paidLeavesAvailable}  days available
              </option>
             
            </select>
          </div>

          <div className="r2 c2">
            <label className="block" htmlFor="">
              Reason
            </label>
            <textarea
              required
              name=""
              id=""
              className="textArea"
              cols={50}
              rows={3}
              maxLength={200}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter your reason for leave..."
            ></textarea>
          </div>
          <div className="r3 c2">
            <label className="block" htmlFor="">
              Notify Team
            </label>
            <input
              className="medium"
              type="text"
              value={notifyTeam}
              onChange={(e) => setNotifyTeam(e.target.value)}
              placeholder="Search Employees"
            />
          </div>

          <div className="r4 c2 right">
            <button
              type="submit"
              className="btn-sm"
              disabled={!startDate || !endDate || !leaveType || !reason || !!dateError}
            >
              Request
            </button>
            <button
              type="button"
              className="btn-sm"
              onClick={() => {
                resetForm(); 
                handleSetShowForm(false); 
                handleSetCurrentLeaveReq(null);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default LeaveRequestForm;