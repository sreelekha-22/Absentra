import React, { useEffect, useState } from "react";
import { nanoid } from "nanoid";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./LeaveRequestForm.css";
import {
  useGetLeaveRequestsByEIDQuery,
  useSubmitLeaveRequestMutation,
  useUpdateLeaveRequestMutation,
} from "../../../api/leaveEndpoints";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import { LeaveRequestStatus, type LeaveRequest } from "../../../api/apiTypes";
import {
  setCurrentLeaveReq,
  setShowLeaveForm,
} from "../../../api/slices/leaveslice";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../api/store";
import EDSidebar from "../../Employee/EDSidebar/EDSidebar";
import CommonModal from "../../CommonModal/CommonModal";
import {
  useGetLeaveBalanceQuery,
  useGetPaidLeavesTakenQuery,
  useGetUnpaidLeavesTakenQuery,
  useUpdateLeaveBalanceMutation,
  useUpdatePaidLeavesTakenMutation,
  useUpdateUnpaidLeavesTakenMutation,
} from "../../../api/employeeEndpoints";

interface FormField {
  label: string;
  name: string;
  value: string | number | boolean | Date | null;
  type?: "text" | "email" | "password" | "select" | "textarea";
  options?: Array<{ label: string; value: string }>;
  disabled?: boolean;
  error?: string;
  customRenderer?: (field: FormField) => React.ReactNode;
}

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
const LeaveRequestForm = () => {
  const dispatch = useDispatch();
  const currentUser = getCurrentUser();
  const employeeId = currentUser?.id;

  // Local state
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [leaveType, setLeaveType] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [notifyTeam, setNotifyTeam] = useState<string>("");
  const [dateError, setDateError] = useState("");

  // Queries
  const { data: leaveBalance = 0 } = useGetLeaveBalanceQuery(employeeId);
  const { data: paidLeavesTaken = 0 } = useGetPaidLeavesTakenQuery(employeeId);
  const { data: unpaidLeavesTaken = 0 } =
    useGetUnpaidLeavesTakenQuery(employeeId);
  const { data: userLeaveRequests = [] } =
    useGetLeaveRequestsByEIDQuery(employeeId);

  // Mutations
  const [submitLeaveRequest] = useSubmitLeaveRequestMutation();
  const [updateLeaveRequest] = useUpdateLeaveRequestMutation();
  const [updateLeaveBalance] = useUpdateLeaveBalanceMutation();
  const [updatePaidLeavesTaken] = useUpdatePaidLeavesTakenMutation();
  const [updateUnpaidLeavesTaken] = useUpdateUnpaidLeavesTakenMutation();

  // Redux state
  const { currentLeaveReq, showLeaveForm } = useSelector(
    (state: RootState) => state.leave
  );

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

  const handleSetCurrentLeaveReq = (data: LeaveRequest | null) => {
    dispatch(setCurrentLeaveReq(data));
  };

  const handleSetShowForm = (show: boolean) => {
    dispatch(setShowLeaveForm(show));
  };

  const resetForm = () => {
    setStartDate(null);
    setEndDate(null);
    setLeaveType("");
    setReason("");
    setDateError("");
  };

  // Normalize date to midnight for consistent comparison
  const normalizeDate = (date: Date): Date => {
    const normalized = new Date(date);
    normalized.setHours(0, 0, 0, 0);
    return normalized;
  };

  const getDayDifference = (date1: Date | null, date2: Date | null): number => {
    if (!date1 || !date2) return 0;
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const isOverlapping = (
    newStart: Date,
    newEnd: Date,
    existingStart: Date,
    existingEnd: Date
  ): boolean => {
    return newStart <= existingEnd && newEnd >= existingStart;
  };

  const validateDates = (): boolean => {
    if (!startDate || !endDate) {
      setDateError("Please select both start and end dates.");
      return false;
    }

    if (startDate > endDate) {
      setDateError("Start date cannot be after End date");
      return false;
    }

    const dayDifference = getDayDifference(startDate, endDate);

    if (dayDifference <= 0) {
      setDateError("Please select a valid date range.");
      return false;
    }

    const availableBalance =
      leaveType === "paid"
        ? leaveBalance - paidLeavesTaken
        : leaveType === "unpaid"
        ? leaveBalance - unpaidLeavesTaken
        : leaveBalance;

    if (availableBalance < dayDifference) {
      setDateError("You don't have enough leave balance for these dates");
      return false;
    }

    const conflictingRequests = userLeaveRequests.filter((req) =>
      ["APPROVED", "PENDING"].includes(req.status)
    );

    const isConflicting = conflictingRequests.some((req) => {
      const reqStart = normalizeDate(new Date(req.startDate));
      const reqEnd = normalizeDate(new Date(req.endDate));

      const newStart = normalizeDate(startDate!);
      const newEnd = normalizeDate(endDate!);

      // Skip current request when editing
      if (currentLeaveReq && req.id === currentLeaveReq.id) return false;

      return isOverlapping(newStart, newEnd, reqStart, reqEnd);
    });

    if (isConflicting) {
      setDateError("Your request overlaps with an existing one.");
      return false;
    }

    setDateError("");
    return true;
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
        req.status &&
        ["APPROVED", "PENDING"].includes(req.status) &&
        (!currentLeaveReq || req.id !== currentLeaveReq.id)
    );

    const hasOverlap = relevantRequests.some((req) => {
      const reqStart = normalizeDate(new Date(req.startDate));
      const reqEnd = normalizeDate(new Date(req.endDate));
      return isDateOverlap(newStart, newEnd, reqStart, reqEnd);
    });

    if (hasOverlap) {
      setDateError(
        "Selected dates conflict with an existing approved or pending leave."
      );
      // Optionally show an alert too
      // alert("Selected dates conflict with existing leave.");
    } else {
      setDateError("");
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
    setDateError("");

    // Check for overlaps immediately
    checkForOverlappingLeaves(start, end);
  };

  /**
   * @description Handles form submission with validation and leave processing
   * @function
   * @param {React.FormEvent} e - Form submission event
   */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateDates()) return;

    const dayDifference = getDayDifference(startDate, endDate);
    const baseLeaveRequest = {
      employeeId: currentUser.id,
      startDate: startDate!.toISOString(),
      endDate: endDate!.toISOString(),
      leaveType,
      reason,
      notifyTeam,
      status: LeaveRequestStatus.PENDING,
      approvedBy: "No action taken yet",
      createdAt: new Date().toISOString(),
    };

    try {
      if (currentLeaveReq && currentLeaveReq.id) {
        // Edit mode
        await updateLeaveRequest({
          id: currentLeaveReq.id,
          updatedReq: {
            ...baseLeaveRequest,
          },
        });
      } else {
        // Add mode
        await submitLeaveRequest({
          id: nanoid(),
          ...baseLeaveRequest,
        }).unwrap();
      }

      resetForm();
      handleSetShowForm(false);
      handleSetCurrentLeaveReq(null);
    } catch (error) {
      console.error("Failed to submit leave request", error);
      alert("Failed to submit leave request. Please try again.");
    }
  };

  let paidLeavesAvailable = leaveBalance;

  const fields: FormField[] = [
    {
      label: "Select Leave Dates",
      name: "dateRange",
      value: "",
      error: dateError,
      customRenderer: () => (
        <DatePicker
          selectsRange
          startDate={startDate}
          endDate={endDate}
          onChange={handleDateChange}
          placeholderText="Select start and end date"
          dateFormat="dd/MM/yy"
          className="date-picker medium"
          isClearable={true}
          wrapperClassName="full-width-date"
        />
      ),
    },
    {
      label: "Leave Type",
      name: "leaveType",
      value: leaveType,
      type: "select" as const,
      options: [
        { label: "-- Select --", value: "" },
        {
          label: `Paid - ${paidLeavesAvailable} days available`,
          value: "paid",
        },
        { label: "Unpaid", value: "unpaid" },
        { label: "Bereavement", value: "bereavement" },
        { label: "Maternity", value: "maternity" },
      ],
    },
    {
      label: "Reason",
      name: "reason",
      value: reason,
      type: "textarea" as const,
      // error: dateError || undefined,
    },
  ];

  return (
    <div className="page">
      <EDSidebar />
      <CommonModal
        title={currentLeaveReq ? "Edit Leave Request" : "Apply for Leave"}
        isOpen={showLeaveForm}
        onClose={() => {
          resetForm();
          handleSetShowForm(false);
          handleSetCurrentLeaveReq(null);
        }}
        onSubmit={handleSubmit}
        submitText="Request Leave"
        disableSubmit={
          !!(!startDate || !endDate || !leaveType || !reason || dateError)
        }
        fields={fields}
        onFieldChange={(name, value) => {
          switch (name) {
            case "leaveType":
              setLeaveType(value);
              break;
            case "reason":
              setReason(value);
              break;
          }
        }}
      ></CommonModal>
    </div>
  );
};

export default LeaveRequestForm;
