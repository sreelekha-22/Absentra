
import { useState } from "react";
import "./EmployeeDashboard.css";
import LeaveRequestForm from "../LeaveRequestForm/LeaveRequestForm";
import LeaveRequests from "../LeaveRequests/LeaveRequests";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../api/store";
import {
  setCurrentLeaveReq,
  setShowLeaveForm,
} from "../../../api/slices/leaveslice";
import AddEmployeeForm from "../../HR/AddEmployeeForm/AddEmployeeForm";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import {
  useGetPaidLeavesTakenQuery,
  useGetUnpaidLeavesTakenQuery,
} from "../../../api/employeeEndpoints";
import CalendarWithLeaves from "../CalendarWithLeaves/CalendarWithLeaves";
import LogoutButton from "../../Logout/LogoutButton";
import { Profile } from "../Profile/Profile";
import EDSidebar from "../EDSidebar/EDSidebar";

const COLORS = ["#4CAF50", "#F44336"];

// import type { LeaveRequest } from "../../../api/apiTypes";

/**
 * Employee Dashboard Component
 * @component
 * @description Main dashboard component for employees showing leave balance, calendar, and leave requests.
 * Includes:
 * - Leave balance summary with pie chart visualization
 * - Interactive leave calendar
 * - Leave request form and history
 * - Employee profile section
 * @returns {JSX.Element} The employee dashboard layout with all components
 *
 * @example
 * <EmployeeDashboard />
 */
export default function EmployeeDashboard() {
  let currentEmployee = getCurrentUser();
  // const [showLeaveForm, setShowLeaveForm] = useState(false);
  // const [currentLeaveRequest, setCurrentLeaveRequest ]= useState<LeaveRequest | null>(null);
  const dispatch = useDispatch();
  const { currentLeaveReq, showLeaveForm } = useSelector(
    (state: RootState) => state.leave
  );
  const { showEmployeeFormInDb } = useSelector(
    (state: RootState) => state.hrDb
  );
  const handleSetShowLeaveForm = (show: boolean) => {
    dispatch(setShowLeaveForm(show));
  };

  const { data: paidLeavesTaken, isLoading: isPaidLoading } =
    useGetPaidLeavesTakenQuery(currentEmployee.id || "");

  const { data: unpaidLeavesTaken, isLoading: isUnpaidLoading } =
    useGetUnpaidLeavesTakenQuery(currentEmployee.id || "");

  // Define total available leaves
  const totalPaidLeaves = 20.0;
  const totalUnpaidLeaves = Infinity;

  // Calculate remaining leaves
  const remainingPaidLeaves = totalPaidLeaves - (paidLeavesTaken || 0);
  const remainingUnpaidLeaves = totalUnpaidLeaves - (unpaidLeavesTaken || 0);

  // Chart Data
  const chartData = [
    { name: "Paid Leaves Taken", value: paidLeavesTaken || 0 },
    { name: "Unpaid Leaves Taken", value: unpaidLeavesTaken || 0 },
  ];
  return (
    <div className="page">
      <EDSidebar/>
      <div className="db-container">
      {showLeaveForm && (
        <>
          <div className="backdrop">
            <LeaveRequestForm />
          </div>
        </>
      )}
      {/* {showEmployeeFormInDb && (
        <>
          <div className="backdrop">
            <AddEmployeeForm />
          </div>
        </>
      )} */}

      <div className="title">
        <span>Me | Leave</span>
        <div>
        <span>Profile- {currentEmployee.name} </span>
        
        </div>
        
      </div>
      <div className="mid-container">
        {/* <div className="inner-container">My Leave Balance</div> */}
        <div className="inner-container">
          <h3>My Leave Balance</h3>

          {/* Summary Cards */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-around",
              marginBottom: 10,
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{ fontWeight: "bold", color: COLORS[0] }}>Paid</div>
              <div>
                {paidLeavesTaken?.toFixed(2) || "0"} / {totalPaidLeaves}
                {remainingPaidLeaves > 0 && (
                  <span
                    style={{
                      color: "#666",
                      fontSize: "12px",
                      display: "block",
                    }}
                  >
                    ({remainingPaidLeaves.toFixed(2)} remaining)
                  </span>
                )}
              </div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontWeight: "bold", color: COLORS[1] }}>Unpaid</div>
              <div>
                {unpaidLeavesTaken || "0"} / ∞
                {remainingUnpaidLeaves !== Infinity && (
                  <span
                    style={{
                      color: "#666",
                      fontSize: "12px",
                      display: "block",
                    }}
                  >
                    ({remainingUnpaidLeaves} remaining)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Donut Chart or Message if no leaves taken */}
          {isPaidLoading || isUnpaidLoading ? (
            <div
              style={{ textAlign: "center", padding: "20px", color: "#666" }}
            >
              Loading...
            </div>
          ) : paidLeavesTaken === 0 && unpaidLeavesTaken === 0 ? (
            <div
              style={{ textAlign: "center", padding: "20px", color: "#666" }}
            >
              🎉 No leaves taken yet.
            </div>
          ) : (
            <div style={{ width: "100%", height: 250 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Legend
                    iconType="circle"
                    layout="vertical"
                    verticalAlign="middle"
                    align="right"
                    wrapperStyle={{ marginRight: 20 }}
                  />
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div
                            style={{
                              backgroundColor: "#fff",
                              border: "1px solid #ccc",
                              padding: "5px 10px",
                            }}
                          >
                            <p>
                              <strong>{data.name}:</strong> {data.value} days
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="inner-container">
          {/* Calendar */}
          <CalendarWithLeaves/>
          </div>
        <div className="inner-container flex-center">
          <div className="btns-container">
            <button
              className="blue-btn"
              onClick={() => handleSetShowLeaveForm(true)}
            >
              Request Leave
            </button>
          </div>
          <Profile/>
        </div>
      </div>

      <div className="bottom-container">
        <LeaveRequests />
      </div>
    </div>
    </div>
  );
}