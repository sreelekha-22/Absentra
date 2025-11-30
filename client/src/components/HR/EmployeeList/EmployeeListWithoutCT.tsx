
import {
  useDeleteEmployeeMutation,
  useGetEmployeesQuery,
  useUpdateEmployeeMutation,
} from "../../../api/employeeEndpoints";
import type { Employee } from "../../../api/apiTypes";
import { useMemo } from "react";
import './EmployeeList.css';
import { useDispatch, useSelector } from "react-redux";
import { setcurrentEmployeeInForm, setshowEmployeeFormInList } from "../../../api/slices/HRDbSlice";
import AddEmployeeForm from "../AddEmployeeForm/AddEmployeeForm";
import type { RootState } from "../../../api/store";
import { useDeleteLeaveRequestsOfAnEmployeeMutation } from "../../../api/leaveEndpoints";
import { Link } from "react-router-dom";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import EDSidebar from "../../Employee/EDSidebar/EDSidebar";


 /**
   * @description EmployeeList component displays a table of all employees with their details and provides
   * functionality to edit, delete, and view leave history for each employee.
   * 
   * @returns {JSX.Element} A React component that renders the employee list table with action buttons
   */
const EmployeeList = () => {
  let currentUser = getCurrentUser();


  const dispatch=useDispatch();
  const {showEmployeeFormInList } =useSelector((state:RootState)=>state.hrDb);
  const { data: employees = [], isLoading } = useGetEmployeesQuery();
  const [updateEmployee] = useUpdateEmployeeMutation();

  const [deleteEmployee] = useDeleteEmployeeMutation();
  const [deleteLeaveRequestsOfAnEmployee]= useDeleteLeaveRequestsOfAnEmployeeMutation();
  // Build map of id → name for quick lookup
  
    /**
     * @description Creates a memoized map of employee IDs to their names for quick lookup
     * @type {Record<string, string>}
     */
  const employeeMap = useMemo(() => {
    const map: Record<string, string> = {};
    employees.forEach((emp) => {
      map[emp.id] = emp.name;
    });
    return map;
  }, [employees]);


   /**
     * @description Handles the deletion of an employee, including reassigning their subordinates if they were a manager
     * @param {Employee} emp - The employee to be deleted
     * @returns {Promise<void>}
     */
  const handleDelete = async (emp: Employee) => {
    const { id, role } = emp;
    const isConfirmed = confirm(`Are you sure to delete Employee with EID ${id}?`);
    
    if (!isConfirmed) return;

    await deleteEmployee(id);

    if (role === "Manager" || role === "HR") {
      const employeesToReassign = employees.filter((e) => e.managerId === id);

      for (const employee of employeesToReassign) {
        await updateEmployee({
          id: employee.id,
          updates: { managerId: "" },
        });
      }
    }

    await deleteLeaveRequestsOfAnEmployee(id);


  };


    /**
     * @description Handles editing an employee by setting the current employee in the form and showing the form
     * @param {Employee} emp - The employee to be edited
     * @returns {void}
     */
function handleEditemployee(emp : Employee){
  dispatch(setcurrentEmployeeInForm(emp));
  dispatch(setshowEmployeeFormInList(true));
}

  if (isLoading) return <p>Loading employees...</p>;

  return (
    <div className="page">
     <EDSidebar/>
    <div className="list-container">
      {showEmployeeFormInList && 
        <div className="backdrop">
          <AddEmployeeForm/>
        </div>
        
      }
      <table className="emp-table">
        <thead >
          <tr>
            <th>EID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Manager</th>
            <th>Actions</th>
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
                
                {/* <td>{emp.managerId ? emp.managerId : "Not Assigned Yet"}</td> */}
                <td>
                  {emp.managerId
                    ? employeeMap[emp.managerId]
                    : "Not Assigned Yet"}
                </td>
                <td>
                  <span className="clickable-span" onClick={() => handleEditemployee(emp) }>
                    <i className="fa-solid fa-user-pen"></i>{" "}
                  </span>
                  |{" "}
                  {
                    currentUser.id !== emp.id && 
                    (<span className="clickable-span" onClick={() => handleDelete(emp)}>
                    <i className="fa fa-trash" aria-hidden="true"></i>
                  </span>)
                  }
                  
                </td>
                <td>
                  <Link to={`/leave-history-by-hr?oneEmployeeId=${emp.id}`}>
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

export default EmployeeList;