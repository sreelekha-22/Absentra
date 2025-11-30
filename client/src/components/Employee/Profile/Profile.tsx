
import type { Employee } from "../../../api/apiTypes";
import { useGetEmployeeByIdQuery } from "../../../api/employeeEndpoints";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import './Profile.css';


/**
 * Profile Component
 * @component
 * @description Displays the current employee's profile information including their manager details.
 * Shows employee ID, name, role, and manager information fetched from the API.
 * @returns {JSX.Element} A profile card with employee information
 *
 * @example
 * // Basic usage
 * <Profile />
 */
export function Profile() {
  let currentEmployee: Employee = getCurrentUser();
  const {data: managerDetails, isLoading:loadingManagerName} = useGetEmployeeByIdQuery(currentEmployee.managerId);
 
  return (
    <div className="profile-container">
      <div>Employee ID: {currentEmployee.id} </div>
      <div>Name : {currentEmployee.name}</div> 
      <div>
        Reports to:
        <span className="green-bg">
         
          { loadingManagerName ? (
            "Loading Manager Name..."
          ) : managerDetails ? (
            managerDetails.name
          ) : (
            "Unknown"
          )} 
        </span>
      </div>
     
     <div>Role: {currentEmployee.role}</div>
    </div>
    
  );
}

