
import { useEffect, useMemo, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import './CalendarWithLeaves.css';
import type { LeaveRequest } from "../../../api/apiTypes";
import { useGetLeaveRequestsByEIDQuery } from "../../../api/leaveEndpoints";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
interface LeaveRequestFiltered extends Omit<LeaveRequest, "startDate" | "endDate"> {
    startDate: Date;
    endDate: Date;
}
/**
 * A React component that displays an interactive calendar highlighting an employee's leave days and holidays
 * @component
 * @description This component renders a calendar visualization that shows:
 * - Approved and pending leave requests with color-coded leave types
 * - Company holidays
 * - Includes a legend explaining the color coding
 * @returns {JSX.Element} Returns a styled calendar component with leave day highlighting
 */
const CalendarWithLeaves = () => {
    /**
     * @description Gets the currently authenticated user
     * @type {Object|undefined}
     */
    const currentUser = getCurrentUser();

    /**
     * @description The employee ID of the current user
     * @type {string|undefined}
     */
    const employeeId = currentUser?.id;
    // Fetch leave requests for this employee

      /**
     * @description Fetches leave requests for the current employee using RTK Query
     * @type {LeaveRequest[]}
     * @default []
     */
    const { data: leaveRequests = [] } = useGetLeaveRequestsByEIDQuery(employeeId, {
        skip: !employeeId,
    });
    // Filter only approved/pending leaves

    /**
     * @description Filters leave requests to only include APPROVED and PENDING statuses
     * @type {LeaveRequest[]}
     */
    // const filteredLeaveRequests = leaveRequests.filter((req) => ["APPROVED", "PENDING"].includes(req.status));
    
    const filteredLeaveRequests = useMemo(() => 
        leaveRequests.filter((req) => ["APPROVED", "PENDING"].includes(req.status)),
        [leaveRequests]
    );
    // Simulated holidays (optional, can fetch dynamically too)
    const HOLIDAYS = ["2025-01-01", "2025-12-25"];
    // Map each date to its leave type
    const [leaveByDateMap, setLeaveByDateMap] = useState<Record<string, string>>({});
    useEffect(() => {
        if (!filteredLeaveRequests.length)
            return;
        const map: Record<string, string> = {};
        filteredLeaveRequests.forEach((req) => {
            let currentDate = new Date(req.startDate);
            const endDate = new Date(req.endDate);
            while (currentDate <= endDate) {
                const dateStr = currentDate.toISOString().split("T")[0]; // YYYY-MM-DD
                map[dateStr] = req.leaveType;
                currentDate.setDate(currentDate.getDate() + 1);
            }
        });
        setLeaveByDateMap(map);
    }, [filteredLeaveRequests]);
    // Define color mapping
    const LEAVE_TYPE_COLORS: Record<string, string> = {
        paid: "#c8e6c9", // Light green
        unpaid: "#ffe0b2", // Light orange
        bereavement: "#fff9c4", // Light yellow
        maternity: "#bbdefb", // Light blue
        default: "#f5f5f5" // Default gray
    };


    // Helper function to check if a date is a holiday
     /**
     * @description Checks if a given date is a company holiday
     * @function
     * @param {Date} date - The date to check
     * @returns {boolean} Returns true if the date is a holiday, false otherwise
     */
    const isHoliday = (date: Date): boolean => {
        const dateStr = date.toISOString().split("T")[0];
        return HOLIDAYS.includes(dateStr);
    };
    return (<div className="calendar-container">
      <h3>Your Leave Calendar</h3>
      <DatePicker selected={null} onChange={() => { }} // No action needed unless you need selection
     inline dayClassName={(date) => {
            const dateStr = date.toISOString().split("T")[0];
            if (isHoliday(date)) {
                return "highlight-holiday";
            }
            const leaveType = leaveByDateMap[dateStr];
            
            const colorClass = leaveType
                ? `highlight-${leaveType}`
                : "highlight-default";
            return `highlight-day ${colorClass}`;
        }}/>
      <div className="legend">
        <div><span style={{ backgroundColor: "#c8e6c9" }}></span> Paid Leave</div>
        <div><span style={{ backgroundColor: "#ffe0b2" }}></span> Unpaid Leave</div>
        <div><span style={{ backgroundColor: "#fff9c4" }}></span> Bereavement</div>
        <div><span style={{ backgroundColor: "#bbdefb" }}></span> Maternity</div>
        <div><span style={{ backgroundColor: "#ffcdd2" }}></span> Holiday</div>
      </div>
    </div>);
};
export default CalendarWithLeaves;