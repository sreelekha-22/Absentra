import type { Employee } from "../../../api/apiTypes";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import { useGetTeamQuery } from "../../../api/managerEndpoints";
import { Link } from "react-router-dom";
import EDSidebar from "../../Employee/EDSidebar/EDSidebar";
import CommonTable from "../../CommonTable/CommonTable";

/**
 * @description Displays a list of team members for the current manager with their basic information
 * and a link to view each employee's leave history.
 *
 * @returns {JSX.Element} A React component that renders a table of team members with their details
 * and leave history links.
 */
const TeamList = () => {
  const dispatch = useDispatch();
  const currentEmployeeId = getCurrentUser().id;
  const { data: employees = [], isLoading } = useGetTeamQuery(currentEmployeeId);

  const columns = [
    {
      key: 'id',
      label: 'EID',
    },
    {
      key: 'name',
      label: 'Name',
    },
    {
      key: 'email',
      label: 'Email',
    },
    {
      key: 'role',
      label: 'Role',
    },
    {
      key: 'leaveHistory',
      label: 'View Leave History',
      render: (emp: Employee) => (
        <Link to={`/leave-history-by-manager?oneEmployeeId=${emp.id}`}>
          <i className="fa-solid fa-magnifying-glass" title="View Leave History"></i>
        </Link>
      ),
    },
  ];

  return (
    <div className="page">
      <EDSidebar />
      <div className="list-container">
        <CommonTable
          data={employees}
          columns={columns}
          isLoading={isLoading}
          emptyMessage="No team members found."
        />
      </div>
    </div>
  );
};

export default TeamList;