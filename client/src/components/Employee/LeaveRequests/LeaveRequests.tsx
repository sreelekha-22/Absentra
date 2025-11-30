import React from "react";
import type { LeaveRequest } from "../../../api/apiTypes";
import { EmployeeActions, LeaveRequestStatus } from "../../../api/apiTypes";
import {
  useGetLeaveRequestsByEIDQuery,
  useUpdateLeaveRequestMutation,
} from "../../../api/leaveEndpoints";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import "./LeaveRequests.css";
import {
  setCurrentLeaveReq,
  setShowLeaveForm,
} from "../../../api/slices/leaveslice";
import { useDispatch } from "react-redux";
import { useUpdateLeaveBalanceByEmployeeIdMutation } from "../../../api/employeeEndpoints";
import CommonTable from "../../CommonTable/CommonTable";

interface LeaveRequestsProps {
  employeeId?: string;
}

/**
 * Leave Requests Component
 * @component
 * @description Displays a list of leave requests with the ability to modify or cancel pending requests.
 * Handles leave request status changes and updates leave balances accordingly.
 * @param {LeaveRequestsProps} props - Component props
 * @returns {JSX.Element} A section displaying leave requests with action controls
 *
 * @example
 * // Basic usage (current user's leaves)
 * <LeaveRequests />
 *
 * // View specific employee's leaves
 * <LeaveRequests employeeId="emp123" />
 */

const LeaveRequests = ({ employeeId }: LeaveRequestsProps) => {
  const dispatch = useDispatch();
  const currentUser = getCurrentUser();
  const currentEmployeeId = employeeId ?? currentUser.id;

  const { data: leaveRequests, isLoading: loadingLeaveRequests } =
    useGetLeaveRequestsByEIDQuery(currentEmployeeId);

  const [updateLeaveRequest] = useUpdateLeaveRequestMutation();
  const [updateLeaveBalances] = useUpdateLeaveBalanceByEmployeeIdMutation();

  /**
   * @description Sets the current leave request in Redux store for editing
   * @function
   * @param {LeaveRequest | null} data - Leave request data or null to clear
   */
  const handleSetCurrentLeaveReq = (data: LeaveRequest | null) => {
    dispatch(setCurrentLeaveReq(data));
  };

  /**
   * @description Shows or hides the leave request form
   * @function
   * @param {boolean} show - Whether to show the form
   */
  const handleSetShowForm = (show: boolean) => {
    dispatch(setShowLeaveForm(show));
  };

  /**
   * @description Handles changing the status of a leave request
   * @function
   * @param {string} reqId - ID of the leave request to update
   * @param {LeaveRequestStatus} updatedStatus - New status for the request
   */

  const handleReqStatusChange = async (
    reqId: string,
    updatedStatus: LeaveRequestStatus
  ) => {
    const req = leaveRequests?.find((r) => r.id === reqId);
    if (!req || !req.employeeId) return;

    const diffDays = getDayDifference(
      new Date(req.startDate),
      new Date(req.endDate)
    );

    let dateNow = getDateFormat(new Date());

    await updateLeaveRequest({
      id: reqId,
      updatedReq: {
        status: updatedStatus,
        approvedBy: `${updatedStatus} by ${currentUser?.name} on ${dateNow}`,
      },
    });

    updateLeaveBalances({
      reqId,
      employeeId: req.employeeId,
      diffDays,
      leaveType: req.leaveType,
    });
  };

  /**
   * @description Handles action selection from dropdown (modify/cancel)
   * @function
   * @param {React.ChangeEvent<HTMLSelectElement>} event - The select change event
   * @param {LeaveRequest} currentRequest - The leave request being acted upon
   */

  const handleActionChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
    currentRequest: LeaveRequest
  ) => {
    const action = event.target.value;

    if (action === EmployeeActions.MODIFY) {
      handleSetCurrentLeaveReq(currentRequest);
      handleSetShowForm(true);
    } else if (action === EmployeeActions.CANCEL) {
      const isConfirmed = confirm("Are you sure to CANCEL Leave Request?");
      if (!isConfirmed) return;
      handleReqStatusChange(currentRequest.id, LeaveRequestStatus.CANCELLED);
    }

    event.target.value = "";
  };

  function getDateFormat(date: Date): string {
    const month = date.getMonth() + 1;
    return `${date.getDate()} ${month} ${date.getFullYear()}`;
  }

  function getDayDifference(date1: Date, date2: Date): number {
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1;
  }

  const columns = [
    {
      key: "appliedOn",
      label: "Applied On",
      render: (req: LeaveRequest) => getDateFormat(new Date(req.createdAt)),
    },
    {
      key: "requestedFor",
      label: "Requested For",
      render: (req: LeaveRequest) => {
        const start = getDateFormat(new Date(req.startDate));
        const end = getDateFormat(new Date(req.endDate));
        const days = getDayDifference(
          new Date(req.startDate),
          new Date(req.endDate)
        );
        return (
          <>
            {start} - {end} <br /> <small>{days} days</small>
          </>
        );
      },
    },
    {
      key: "leaveType",
      label: "Leave Type",
      render: (req: LeaveRequest) => req.leaveType,
    },
    {
      key: "reason",
      label: "Reason",
      render: (req: LeaveRequest) => req.reason,
    },
    {
      key: "status",
      label: "Status",
      render: (req: LeaveRequest) => req.status,
    },
    {
      key: "approvedBy",
      label: "Action Taken",
      render: (req: LeaveRequest) => req.approvedBy,
    },
    {
      key: "actions",
      label: "Actions",
      render: (req: LeaveRequest) => (
        <select
          style={{ width: "150px", height: "40px" }}
          onChange={(e) => handleActionChange(e, req)}
          defaultValue=""
        >
          <option value="" disabled hidden>
            Actions
          </option>
          <option
            value={EmployeeActions.MODIFY}
            disabled={req.status !== LeaveRequestStatus.PENDING}
          >
            Modify
          </option>
          <option
            value={EmployeeActions.CANCEL}
            disabled={
              req.status === LeaveRequestStatus.REJECTED ||
              req.status === LeaveRequestStatus.CANCELLED
            }
          >
            Cancel
          </option>
        </select>
      ),
    },
  ];

  return (
    <div className="req-section">
      <h3>My Leave Requests</h3>

      <CommonTable
        data={leaveRequests || []}
        columns={columns}
        isLoading={loadingLeaveRequests}
        emptyMessage="No leave requests found."
      />
    </div>
  );
};

export default LeaveRequests;
