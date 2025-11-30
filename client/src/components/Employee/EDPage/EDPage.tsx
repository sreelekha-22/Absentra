import { useSelector } from "react-redux";
import EmployeeList from "../../HR/EmployeeList/EmployeeList";
import EDSidebar from "../EDSidebar/EDSidebar";
import EmployeeDashboard from "../EmployeeDashboard/EmployeeDashboard";
import './EDPage.css';
import type { RootState } from "../../../api/store";
import TeamList from "../../Manager/TeamList/TeamList";
import TeamLeaveRequests from "../../Manager/TeamLeaveRequests/TeamLeaveRequests";
import { getCurrentUser } from "../../../utilities/employeeFuncs";



/**
 * Employee Dashboard Page component that renders different views based on user role
 * @component
 * @description The main page component that conditionally renders different dashboard views
 * based on the authenticated user's role (Employee, HR, or Manager) and current view selection.
 * @returns {JSX.Element} The appropriate dashboard view based on user role and selected view
 * 
 * @example
 * // Renders the EmployeeDashboard for a regular employee
 * <EDPage />
 */

export default function EDPage(){
    // let role= "HR";
    // let role= "Manager";
      let role = getCurrentUser()?.role;
    const {view }=useSelector((state:RootState) => state.hrDb);
    const {managerView } =useSelector((state:RootState) => state.managerDb);

// let view='dashboard';

    return (
        <div className="page">
            <EDSidebar/>
            {role === "Employee" &&
                <EmployeeDashboard/>
            }
            {role==="HR" && view==='dashboard' && 
               <EmployeeDashboard/>
            }
             {role==="HR" && view==='AllEmployees' &&
                <EmployeeList />
            }
             {role==="HR" && view==='allRequests' &&
               <TeamLeaveRequests allEmployees={true} isHr="true"/>
            }



            {role==="Manager" && managerView==='dashboard' && 
                <EmployeeDashboard/>
            }
             {role==="Manager" && managerView==='teamList' && 
                <TeamList/>
            }
            {role==="Manager" && managerView==='teamRequests' && 
                <TeamLeaveRequests/>
            }
            
           
           
        </div>
    );
}