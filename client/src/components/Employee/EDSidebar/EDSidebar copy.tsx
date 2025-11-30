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
  function handleSetHRView(newView: string){
    dispatch(setView(newView));
    
  }

   /**
   * @description Handles showing the employee form in the appropriate context
   * @function
   */
  function handleSetShowEmployeeForm() {
    if (view === "dashboard") {
      dispatch(setshowEmployeeFormInDb(true));
    } else if (view === "AllEmployees") {
      dispatch(setshowEmployeeFormInList(true));
    }
    setActiveItem("addEmployee");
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

     
        <div
          // className="clickable-div"
          className={`clickable-div ${isActive("dashboard") ? "active" : ""}`}
          onClick={() => {
            setActiveItem("dashboard");
            handleSetView("dashboard");
            handleSetManagerView("dashboard");
          }}
        >
          <i className="fa-solid fa-house icon-md"></i>
        </div>

        {/* <div>
          <i className="fa-solid fa-user icon-md"></i>
        </div> */}

        {role === "HR" && (
          <>
            <div
              className={`clickable-div ${isActive("ViewAllEmployees") ? "active" : ""}`}
              onClick={() => {
                setActiveItem("ViewAllEmployees");
                handleSetView("AllEmployees");

              }}
            >
              <i className="fa-solid fa-user icon-md"></i>
              <div>View All Employees</div>
            </div>


            <div
              className={`clickable-div ${isActive("AddEmployee") ? "active" : ""}`}
              onClick={() => {
                setActiveItem("AddEmployee");
                handleSetShowEmployeeForm();
              }}
            >
              Add Employee
            </div>


            <div
              className={`clickable-div ${isActive("ActiveLeaveReq") ? "active" : ""}`}
              onClick={() => {
                setActiveItem("ActiveLeaveReq");
                handleSetHRView("allRequests");
                dispatch(setHRStatus("PENDING"));
              }}
            >
              Active Leave Requests
            </div>
            <div
              className={`clickable-div ${isActive("AllLeaveReq") ? "active" : ""}`}
              onClick={() => {
                setActiveItem("AllLeaveReq");
                handleSetHRView("allRequests");
                dispatch(setHRStatus(""));
              }}
            >
              All Leave Requests
            </div>
          </>
        )}

        {role === "Manager" && (
          <>
            <div
              className={`clickable-div ${isActive("teamList") ? "active" : ""}`}
              onClick={() => {handleSetManagerView("teamList");setActiveItem("teamList");}}
            >
              <i className="fa-solid fa-user icon-md"></i>
              <div>View Team</div>
            </div>
            <div
              className={`clickable-div ${isActive("teamActiveRequests") ? "active" : ""}`}
              onClick={() => {
                setActiveItem("teamActiveRequests");
                handleSetManagerView("teamRequests");
                dispatch(setStatus("PENDING"));
              }}
            >
              Active Leave Requests
            </div>
            <div
              className={`clickable-div ${isActive("teamAllRequests") ? "active" : ""}`}
              onClick={() => {
                setActiveItem("teamAllRequests");
                handleSetManagerView("teamRequests");
                dispatch(setStatus(""));
              }}
            >
              All Leave Requests
            </div>
          </>
        )}

        <LogoutButton/>
      </div>
    </div>
  );
}