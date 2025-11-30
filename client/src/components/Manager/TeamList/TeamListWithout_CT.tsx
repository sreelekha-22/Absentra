import type { Employee } from "../../../api/apiTypes";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import { useGetTeamQuery } from "../../../api/managerEndpoints";
import { Link } from "react-router-dom";
import EDSidebar from "../../Employee/EDSidebar/EDSidebar";


/**
 * @description Displays a list of team members for the current manager with their basic information
 * and a link to view each employee's leave history.
 * 
 * @returns {JSX.Element} A React component that renders a table of team members with their details
 * and leave history links.
 */
const TeamListWithout_CT = () => {
  const dispatch = useDispatch();
  const currentEmployeeId = getCurrentUser().id;
  const { data: employees = [], isLoading } =
    useGetTeamQuery(currentEmployeeId);

  if (isLoading) return <p>Loading employees...</p>;

  return (
  <div className="page">
      <EDSidebar/>
     <div className="list-container">
      <table className="emp-table">
        <thead>
          <tr>
            <th>EID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>View Leave History</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp: Employee) => {
            return (
              <tr key={emp.id}>
                <td>{emp.id}</td>
                <td>{emp.name}</td>
                <td>{emp.email}</td>
                <td>{emp.role}</td>
                <td>
                  <Link to={`/leave-history-by-manager?oneEmployeeId=${emp.id}`}>
                    <i
                      className="fa-solid fa-magnifying-glass"
                      title="View Leave History"
                    ></i>
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
   </div>
  );
};

export default TeamListWithout_CT;
