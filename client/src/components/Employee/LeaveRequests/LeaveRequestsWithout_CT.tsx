
// import { useState, type Dispatch, type SetStateAction } from "react";
import type { LeaveRequest } from "../../../api/apiTypes";
import {EmployeeActions, LeaveRequestStatus } from "../../../api/apiTypes";
import {  useGetLeaveRequestsByEIDQuery, useUpdateLeaveRequestMutation } from "../../../api/leaveEndpoints";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import './LeaveRequests.css';
import { setCurrentLeaveReq, setShowLeaveForm } from '../../../api/slices/leaveslice';
import { useDispatch } from "react-redux";
// import type { RootState } from "../../../api/store";
import { useUpdateLeaveBalanceByEmployeeIdMutation } from "../../../api/employeeEndpoints";
// (req:LeaveRequest) => void;

// interface LeaveRequestsProps {
//   setCurrentLeaveRequest: Dispatch<SetStateAction<LeaveRequest | null> >;
//   setShowLeaveForm : Dispatch<SetStateAction<boolean>>;
// }
interface LeaveRequestsProps{
   /**
   * @description Optional employee ID to view leave requests for a specific employee
   * @type {string|undefined}
   */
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

const LeaveRequests = ({employeeId} :LeaveRequestsProps) => {
  const dispatch = useDispatch();
  // const { currentLeaveReq , showLeaveForm } = useSelector((state : RootState) => state.leave);
   
   /**
   * @description Sets the current leave request in Redux store for editing
   * @function
   * @param {LeaveRequest | null} data - Leave request data or null to clear
   */
  const handleSetCurrentLeaveReq = (data:LeaveRequest|null) => {
      dispatch(setCurrentLeaveReq(data));
    };
  

     /**
   * @description Shows or hides the leave request form
   * @function
   * @param {boolean} show - Whether to show the form
   */
    const handleSetShowForm = (show : boolean) => {
      dispatch(setShowLeaveForm(show));
    };
  let currentUser = getCurrentUser();
  let currentEmployeeId = employeeId ??  currentUser.id;
  const { data: leaveRequests, isLoading: loadingLeaveRequests } =
    useGetLeaveRequestsByEIDQuery(currentEmployeeId);

    // const [cancelLeaveRequest]  = useCancelLeaveRequestMutation();

    const [updateLeaveRequest] = useUpdateLeaveRequestMutation();
    
    const [updateLeaveBalances] = useUpdateLeaveBalanceByEmployeeIdMutation();
   
   
    /**
   * @description Handles changing the status of a leave request
   * @function
   * @param {string} reqId - ID of the leave request to update
   * @param {LeaveRequestStatus} updatedStatus - New status for the request
   */
    const handleReqStatusChange = async (reqId: string, updatedStatus: LeaveRequestStatus) => {
      const req = leaveRequests?.find((r) => r.id === reqId);
      if (!req || !req.employeeId) return;
    
      
    
      const employeeId = req.employeeId;
    
      // await setCurrentLeaveReq(employeeId);
      const diffDays = getDayDifference(new Date(req.startDate), new Date(req.endDate));
    
      // Step 1: Update leave request status
      // await updateLeaveRequest({ id: reqId, updatedReq: { status: updatedStatus } });
    
      let dateNow= getDateFormat(new Date());
      // Step 1: Update leave request status
      await updateLeaveRequest({ id: reqId, updatedReq: { 
        status: updatedStatus,
        approvedBy : `${updatedStatus} by ${currentUser?.name} on  ${dateNow} `, 
      } });

      // Only proceed if status is REJECTED
      // if (updatedStatus !== "REJECTED") return;
    
      // <ActionComp employeeId="employeeId" diffDays={diffDays} leaveType={req.leaveType} />
    
      updateLeaveBalances({
        reqId,
        employeeId,
        diffDays,
        leaveType : req.leaveType,
      });
    
     
    };
    

     /**
   * @description Handles action selection from dropdown (modify/cancel)
   * @function
   * @param {React.ChangeEvent<HTMLSelectElement>} event - The select change event
   * @param {LeaveRequest} currentRequest - The leave request being acted upon
   */
    const handleActionChange = (event:React.ChangeEvent<HTMLSelectElement> , currentRequest:LeaveRequest) => {
     let action= event.target.value ;
    
        if (action === EmployeeActions.MODIFY) {
          
          handleSetCurrentLeaveReq(currentRequest); 
          handleSetShowForm(true);
          // now modify dropdown option to default
        } else if (action === EmployeeActions.CANCEL) {
          const isConfirmed = confirm(`Are you sure to CANCEL Leave Request ?`);
            if (!isConfirmed) return;

          handleReqStatusChange(currentRequest.id,LeaveRequestStatus.CANCELLED);
          // if (window.confirm("Are you sure you want to cancel this leave request?")) {
          //   cancelLeaveRequest(currentRequest?.id); // your API or function to cancel
          // }
        }
        event.target.value = "";
        // Reset dropdown after selection
        // You can do this via ref or state depending on your setup
      };
      function getDateFormat(date :Date){
        let month=date.getMonth()+1;
        let dateString = date.getDate()+" "+ month +" "+date.getFullYear();
        return dateString;
      }
     

       /**
   * @description Calculates the difference in days between two dates (inclusive)
   * @function
   * @param {Date} date1 - Start date
   * @param {Date} date2 - End date
   * @returns {number} Number of days between dates
   */
      function getDayDifference(date1: Date, date2: Date): number {
        const time1 = date1.getTime();
        const time2 = date2.getTime();
      
        const diffTime = Math.abs(time2 - time1);
      
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
        return diffDays+1;
      }
  if (loadingLeaveRequests) {
    return <p>Loading Leave Requests...</p>;
  }
  return (
    <div className="req-section">
      <h3>My Leave Requests</h3>
      <div className="reuests-container">
        {leaveRequests &&
          leaveRequests.length > 0 &&
          leaveRequests.map((req,index) => {
            const createdAt = new Date(req.createdAt);
            const startDate = new Date(req.startDate);
            const endDate = new Date(req.endDate);
            return (
              <div className="req" key={index}>
                <div className="req-field">
                  <div>Applied on</div>
                  <div> {getDateFormat(createdAt)}</div>         
                </div>
                <div className="req-field ">
                  <div>Requested For</div>
                  <div>
                    {getDateFormat(startDate)} - {getDateFormat(endDate)} 
                  </div>
                  <div>{getDayDifference(startDate,endDate)} days</div>
                </div>
                <div className="req-field">
                  <div>Leave Type</div>
                  <div>{req.leaveType} </div>
                </div>
                <div className="req-field ">
                  <div>Reason</div>
                  <div className="req-field-content">{req.reason} </div>
                </div>
                <div className="req-field">
                  <div>Status</div>
                  <div> {req.status} </div>
                </div>
                <div className="req-field">
                  <div>Action Taken</div>
                  <div className="req-field-content">{req.approvedBy}</div>
                  {/* <div className="req-field-content">dditionally, you're trying to style the leave request section so that it spans full viewport width (100vw) and allows horizontal scrolling on smaller screens — which can be achieved by applying overflow-x: auto and min-width: max-content styles to the appropriate </div> */}
                </div>

              {currentUser.id ===currentEmployeeId && 
                 <div className="req-field">
                 <select
                   name="actions"
                   id="actions"
                   className="action-select"
                   onChange={(e) => handleActionChange(e,req)}
                   defaultValue=""
                 >
                   <option value="" disabled hidden>
                      Actions
                   </option>
                   <option value={EmployeeActions.MODIFY} disabled={req.status!==LeaveRequestStatus.PENDING} >Modify</option>
                   <option value={EmployeeActions.CANCEL} disabled={req.status===LeaveRequestStatus.REJECTED || req.status===LeaveRequestStatus.CANCELLED} >Cancel</option>
                 </select>
               </div>

              }
               
              </div>
            );
          })}
      </div>
    </div>
  );
};
export default LeaveRequests;
