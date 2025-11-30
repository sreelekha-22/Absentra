import { Link } from "react-router-dom";
import "./EDSidebar.css";

import {
  setHRStatus,
  setshowEmployeeFormInDb,
  setshowEmployeeFormInList,
  setView,
} from "../../../api/slices/HRDbSlice";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../api/store";
import { setManagerView, setStatus } from "../../../api/slices/ManagerDbSlice";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import LogoutButton from "../../Logout/LogoutButton";
import { useState } from "react";

/**
 * Sidebar navigation component for the Employee Dashboard
 * @component
 * @description A responsive sidebar that displays different navigation options based on user role (HR, Manager, or Employee).
 * Provides navigation between dashboard views and handles view state management.
 * @returns {JSX.Element} The sidebar navigation component with role-specific menu items
 *
 * @example
 * <EDSidebar />
 */

export default function EDSidebar() {
  const dispatch = useDispatch();
  const { view } = useSelector((state: RootState) => state.hrDb);
  const { managerView } = useSelector((state: RootState) => state.managerDb);

  const [activeItem, setActiveItem] = useState<string>("dashboard");

  // let role = "Manager";
  let role = getCurrentUser()?.role;

  /**
   * @description Handles setting the HR dashboard view
   * @function
   * @param {string} newView - The new view to set ('dashboard', 'AllEmployees', etc.)
   */
  function handleSetView(newView: string) {
    dispatch(setView(newView));
  }

  /**
   * @description Handles setting the Manager dashboard view
   * @function
   * @param {string} newView - The new view to set ('dashboard', 'teamList', etc.)
   */
  function handleSetManagerView(newView: string) {
    dispatch(setManagerView(newView));
  }
  function handleSetHRView(newView: string) {
    dispatch(setView(newView));
  }

  /**
   * @description Handles showing the employee form in the appropriate context
   * @function
   */
  function handleSetShowEmployeeForm() {
  
      dispatch(setshowEmployeeFormInList(true));
    
  }

  /**
   * @description Checks if a sidebar item is currently active
   * @function
   * @param {string} itemName - The name of the item to check
   * @returns {boolean} True if the item is active, false otherwise
   */
  const isActive = (itemName: string) => {
    return activeItem === itemName;
  };

  return (
    <div className="sideBar">
      <div className="icon-container">
        {role === "Employee" && (
          <Link to={"/employee/dashboard"} className="navbar-link">
            <i className="fa-solid fa-house icon-md"></i>
          </Link>
        )}

        {role === "HR" && (
          <>
            <Link to={"/hr/dashboard"} className="navbar-link">
              <i className="fa-solid fa-house icon-md"></i>
            </Link>

            <Link
              to={"/hr/allEmployees"}
              className="navbar-link"
            >
              <i className="fa-solid fa-user icon-md"></i>
              <div>View | Add Employee</div>
            </Link>

            {/* <Link
              to={"/hr/addEmployee"}
              className="navbar-link"
              onClick={() => {
                handleSetShowEmployeeForm();
              }}
            >
              <i className="fa-solid fa-user icon-md"></i>
              <div>Add Employee</div>
            </Link> */}


            <Link
              to={"/hr/activeLeaveRequests"}
              className="navbar-link"
              onClick={() => {
                 dispatch(setHRStatus("PENDING"));
              }}
            >
              <i className="fa-solid fa-user icon-md"></i>
              <div> Active Leave Requests</div>
            </Link>
            <Link
              to={"/hr/allLeaveRequests"}
              className="navbar-link"
              onClick={() => {
                dispatch(setHRStatus(""));
              }}
            >
              <i className="fa-solid fa-user icon-md"></i>
              <div>  All Leave Requests</div>
            </Link>

          </>
        )}

        {role === "Manager" && (
          <>
            <Link to={"/manager/dashboard"} className="navbar-link">
              <i className="fa-solid fa-house icon-md"></i>
            </Link>


            <Link
              to={"/manager/team"}
              className="navbar-link"
            >
              <i className="fa-solid fa-user icon-md"></i>
              <div>View Team</div>
            </Link>


            <Link
              to={"/manager/activeLeaveRequests"}
              className="navbar-link"
              onClick={() => {
                dispatch(setStatus("PENDING"));
              }}
            >
              <i className="fa-solid fa-user icon-md"></i>
              <div> Active Leave Requests</div>
            </Link>
            <Link
              to={"/manager/allLeaveRequests"}
              className="navbar-link"
              onClick={() => {
                dispatch(setStatus(""));
              }}
            >
              <i className="fa-solid fa-user icon-md"></i>
              <div>  All Leave Requests</div>
            </Link>
          </>
        )}

        <LogoutButton />
      </div>
    </div>
  );
}
