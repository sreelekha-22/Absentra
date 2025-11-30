import { LeaveRequestStatus, type LeaveRequest } from "../../../api/apiTypes";
import { useUpdateLeaveRequestMutation } from "../../../api/leaveEndpoints";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import "./TeamLeaveRequests.css";
import { useSelector } from "react-redux";
import type { RootState } from "../../../api/store";
import { useGetTeamLeaveRequestsQuery } from "../../../api/managerEndpoints";
import { useUpdateLeaveBalanceByEmployeeIdMutation } from "../../../api/employeeEndpoints";
import { useLocation } from "react-router-dom";
import EDSidebar from "../../Employee/EDSidebar/EDSidebar";
import CommonTable from "../../CommonTable/CommonTable";

interface TeamLeaveRequestsProps {
  /**
   * @description Flag to indicate whether to show leave requests for all employees
   * @type {boolean | string | undefined}
   */
  allEmployees?: boolean | string;

  /**
   * @description Specific employee ID to filter leave requests
   * @type {string | undefined}
   */
  oneEmployeeId?: string;

  /**
   * @description Flag to indicate if the viewer is HR
   * @type {string | undefined}
   */
  isHr?: string;
}

/**
 * @description Component that displays and manages team leave requests for managers or HR personnel.
 * Allows approving/rejecting pending requests and viewing all historical requests.
 *
 * @param {TeamLeaveRequestsProps} props - Component props
 * @returns {JSX.Element} A React component that renders leave request cards with action buttons
 */
const TeamLeaveRequests = ({
  allEmployees: propAllEmployees,
  oneEmployeeId: propOneEmployeeId,
  isHr,
}: TeamLeaveRequestsProps) => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const queryAllEmployees = searchParams.get("allEmployees");
  const queryOneEmployeeId = searchParams.get("oneEmployeeId");

  const allEmployees = propAllEmployees ?? queryAllEmployees ?? undefined;
  const oneEmployeeId = propOneEmployeeId ?? queryOneEmployeeId ?? undefined;

  const { status: mgStatus } = useSelector(
    (state: RootState) => state.managerDb
  );
  const { status: hrStatus } = useSelector((state: RootState) => state.hrDb);

  let status = isHr ? hrStatus : mgStatus;

  let currentUser = getCurrentUser();

  const getTeamReqsObj = {
    managerId: currentUser.id,
    status: status ? LeaveRequestStatus.PENDING : undefined,
    allEmployees: !!allEmployees,
    oneEmployeeId: oneEmployeeId || undefined,
  };

  const { data: leaveRequests, isLoading: loadingLeaveRequests } =
    useGetTeamLeaveRequestsQuery(getTeamReqsObj);

  /**
   * @description Formats a Date object into a readable string (DD MM YYYY)
   * @param {Date} date - The date to format
   * @returns {string} Formatted date string
   */
  function getDateFormat(date: Date) {
    return `${date.getDate()} ${date.getMonth()} ${date.getFullYear()}`;
  }

  /**
   * @description Calculates the difference in days between two dates (inclusive)
   * @param {Date} date1 - Start date
   * @param {Date} date2 - End date
   * @returns {number} Number of days between dates (inclusive)
   */
  function getDayDifference(date1: Date, date2: Date): number {
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1;
  }

  const [updateLeaveRequest] = useUpdateLeaveRequestMutation();
  const [updateLeaveBalances] = useUpdateLeaveBalanceByEmployeeIdMutation();

  /**
   * @description Handles changing the status of a leave request (APPROVED/REJECTED)
   * @param {string} reqId - The ID of the leave request to update
   * @param {LeaveRequestStatus} updatedStatus - New status for the request
   * @returns {Promise<void>}
   */
  const handleReqStatusChange = async (
    reqId: string,
    updatedStatus: LeaveRequestStatus
  ) => {
    const req = leaveRequests?.find((r) => r.id === reqId);
    if (!req || !req.employeeId) return;

    const employeeId = req.employeeId;

    const isConfirmed = confirm(
      `Are you sure to ${
        updatedStatus === LeaveRequestStatus.APPROVED ? "APPROVE" : "REJECT"
      } Leave Request for Employee with EID ${employeeId}?`
    );
    if (!isConfirmed) return;

    const diffDays = getDayDifference(
      new Date(req.startDate),
      new Date(req.endDate)
    );
    const dateNow = getDateFormat(new Date());

    await updateLeaveRequest({
      id: reqId,
      updatedReq: {
        status: updatedStatus,
        approvedBy: `${updatedStatus} by ${currentUser?.name} on ${dateNow}`,
      },
    });

    if (updatedStatus === LeaveRequestStatus.REJECTED) {
      updateLeaveBalances({
        reqId,
        employeeId,
        diffDays,
        leaveType: req.leaveType,
      });
    }
  };

  const columns = [
    {
      key: "employeeId",
      label: "Applied By",
    },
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
    },
    {
      key: "reason",
      label: "Reason",
    },
    {
      key: "status",
      label: "Status",
    },
    {
      key: "actions",
      label: "Actions",
      render: (req: LeaveRequest) => (
        <>
          <button
            onClick={() =>
              handleReqStatusChange(req.id, LeaveRequestStatus.APPROVED)
            }
            disabled={[
              LeaveRequestStatus.APPROVED,
              LeaveRequestStatus.REJECTED,
              LeaveRequestStatus.CANCELLED,
            ].includes(req.status)}
          >
            Approve ✔
          </button>
          <button
            onClick={() =>
              handleReqStatusChange(req.id, LeaveRequestStatus.REJECTED)
            }
            disabled={[
              LeaveRequestStatus.APPROVED,
              LeaveRequestStatus.REJECTED,
              LeaveRequestStatus.CANCELLED,
            ].includes(req.status)}
          >
            Reject ✖
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="page">
      <EDSidebar />
      <div className="req-section container">
        <h3>{status ? "Active Leave Requests" : "All Leave Requests"}</h3>

        {loadingLeaveRequests ? (
          <p>Loading Leave Requests...</p>
        ) : !leaveRequests?.length ? (
          <span className="bg-red">No Leave Requests</span>
        ) : (
          <CommonTable
            data={leaveRequests}
            columns={columns}
            isLoading={false}
            emptyMessage="No leave requests found."
          />
        )}
      </div>
    </div>
  );
};

export default TeamLeaveRequests;
