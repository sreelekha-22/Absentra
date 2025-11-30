// import { useState, type Dispatch, type SetStateAction } from "react";
import  { LeaveRequestStatus } from "../../../api/apiTypes";
import { useUpdateLeaveRequestMutation } from "../../../api/leaveEndpoints";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import "./TeamLeaveRequests.css";
// import { setCurrentLeaveReq} from '../../../api/slices/leaveslice';
import { useSelector } from "react-redux";
import type { RootState } from "../../../api/store";
import { useGetTeamLeaveRequestsQuery } from "../../../api/managerEndpoints";
import { useUpdateLeaveBalanceByEmployeeIdMutation } from "../../../api/employeeEndpoints";
import { useLocation, useParams } from "react-router-dom";
import EDSidebar from "../../Employee/EDSidebar/EDSidebar";

// import { useEffect, useState } from "react";
// import { setStatus } from "../../../api/slices/ManagerDbSlice";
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
const TeamLeaveRequestsWithoutCT = ({
  allEmployees: propAllEmployees,
  oneEmployeeId: propOneEmployeeId,
  isHr,
}: TeamLeaveRequestsProps) => {
   const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

 
  const queryAllEmployees = searchParams.get("allEmployees");
  const queryOneEmployeeId = searchParams.get("oneEmployeeId");

  // Determine final values (props take precedence over query params)
  const allEmployees = propAllEmployees ?? queryAllEmployees ?? undefined;
  const oneEmployeeId = propOneEmployeeId ?? queryOneEmployeeId ?? undefined;

 
  const { status: mgStatus } = useSelector(
    (state: RootState) => state.managerDb
  );
  const { status: hrStatus } = useSelector((state: RootState) => state.hrDb);

  let status = isHr ? hrStatus : mgStatus;

  let currentUser = getCurrentUser();
  let getTeamReqsObj: {
    managerId: string;
    status?: LeaveRequestStatus;
    allEmployees?: boolean;
    oneEmployeeId?: string;
  } = { managerId: currentUser.id };
  if (status) {
    getTeamReqsObj = { ...getTeamReqsObj, status: LeaveRequestStatus.PENDING };
  }
  if (allEmployees) {
    
    getTeamReqsObj = { ...getTeamReqsObj, allEmployees: true };
  }
  if (oneEmployeeId) {
    getTeamReqsObj = { ...getTeamReqsObj, oneEmployeeId: oneEmployeeId };
  }
  const { data: leaveRequests, isLoading: loadingLeaveRequests } =
    useGetTeamLeaveRequestsQuery(getTeamReqsObj);


    
  /**
   * @description Formats a Date object into a readable string (DD MM YYYY)
   * @param {Date} date - The date to format
   * @returns {string} Formatted date string
   */
  function getDateFormat(date: Date) {
    let dateString =
      date.getDate() + " " + date.getMonth() + " " + date.getFullYear();
    return dateString;
  }

   /**
   * @description Calculates the difference in days between two dates (inclusive)
   * @param {Date} date1 - Start date
   * @param {Date} date2 - End date
   * @returns {number} Number of days between dates (inclusive)
   */
  function getDayDifference(date1: Date, date2: Date): number {
    const time1 = date1.getTime();
    const time2 = date2.getTime();

    const diffTime = Math.abs(time2 - time1);

    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays + 1;
  }

  const [updateLeaveRequest] = useUpdateLeaveRequestMutation();
  //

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

    const isConfirmed = confirm(`Are you sure to ${updatedStatus===LeaveRequestStatus.APPROVED? "APPROVE" : "REJECT"} Leave Request for Employee with EID ${employeeId}?`);
    if (!isConfirmed) return;

    // await setCurrentLeaveReq(employeeId);
    const diffDays = getDayDifference(
      new Date(req.startDate),
      new Date(req.endDate)
    );

    let dateNow = getDateFormat(new Date());
    // Step 1: Update leave request status
    await updateLeaveRequest({
      id: reqId,
      updatedReq: {
        status: updatedStatus,
        approvedBy: `${updatedStatus} by ${currentUser?.name} on  ${dateNow} `,
      },
    });

    // Only proceed if status is REJECTED
    if (updatedStatus !== LeaveRequestStatus.REJECTED) return;

    // <ActionComp employeeId="employeeId" diffDays={diffDays} leaveType={req.leaveType} />

    updateLeaveBalances({
      reqId,
      employeeId,
      diffDays,
      leaveType: req.leaveType,
    });
  };

  if (loadingLeaveRequests) {
    return <p>Loading Leave Requests...</p>;
  }
  return (
     <div className="page">
         <EDSidebar/>
      <div className="req-section container">
      {status ? <h3>Active Leave Requests</h3> : <h3>All Leave Requests</h3>}
      {
          leaveRequests &&
          leaveRequests.length === 0 &&
          <span className="bg-red"> No Leave Requests</span>
        }
      <div className="reuests-container">
       
        {leaveRequests &&
          leaveRequests.length > 0 &&
          leaveRequests.map((req, index) => {
            const createdAt = new Date(req.createdAt);
            const startDate = new Date(req.startDate);
            const endDate = new Date(req.endDate);
            return (
              <div className="req" key={index}>
                <div className="req-field">
                  <div>Applied By</div>
                  <div> {req.employeeId}</div>
                </div>
                <div className="req-field">
                  <div>Applied on</div>
                  <div> {getDateFormat(createdAt)}</div>
                </div>
                <div className="req-field">
                  <div>Requested For</div>
                  <div>
                    {getDateFormat(startDate)} - {getDateFormat(endDate)}
                  </div>
                  <div>{getDayDifference(startDate, endDate)} days</div>
                </div>
                <div className="req-field">
                  <div>Leave Type</div>
                  <div>{req.leaveType} </div>
                </div>
                <div className="req-field">
                  <div>Reason</div>
                  <div className="req-field-content">{req.reason} </div>
                </div>
                <div className="req-field">
                  <div>Status</div>
                  <div> {req.status} </div>
                </div>
                <div className="req-field">
                  <div>Actions</div>
                  {/* <button onClick={() => handleReqStatusChange(req.id,"APPROVED")}>Approve ✔</button>
                  <button onClick={() => handleReqStatusChange(req.id,"REJECTED")}>Reject X</button> */}
                  <button
                    onClick={() => handleReqStatusChange(req.id, LeaveRequestStatus.APPROVED)}
                    disabled={[LeaveRequestStatus.APPROVED,LeaveRequestStatus.REJECTED,LeaveRequestStatus.CANCELLED].includes(
                      req.status
                    )}
                  >
                    Approve ✔
                  </button>
                  <button
                    onClick={() => handleReqStatusChange(req.id, LeaveRequestStatus.REJECTED)}
                    disabled={[LeaveRequestStatus.APPROVED,LeaveRequestStatus.REJECTED,LeaveRequestStatus.CANCELLED].includes(
                      req.status
                    )}
                  >
                    Reject ✖
                  </button>
                </div>
              </div>
            );
          })}
      </div>
    </div>
    </div>
  );
};
export default TeamLeaveRequestsWithoutCT;