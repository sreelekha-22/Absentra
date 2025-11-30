import {
  useDeleteEmployeeMutation,
  useGetEmployeesQuery,
  useUpdateEmployeeMutation,
} from "../../../api/employeeEndpoints";
import type { Employee } from "../../../api/apiTypes";
import { useMemo } from "react";
import "./EmployeeList.css";
import { useDispatch, useSelector } from "react-redux";
import {
  setcurrentEmployeeInForm,
  setshowEmployeeFormInList,
} from "../../../api/slices/HRDbSlice";
import type { RootState } from "../../../api/store";
import { useDeleteLeaveRequestsOfAnEmployeeMutation } from "../../../api/leaveEndpoints";
import { Link } from "react-router-dom";
import { getCurrentUser } from "../../../utilities/employeeFuncs";
import EDSidebar from "../../Employee/EDSidebar/EDSidebar";
import CommonTable from "../../CommonTable/CommonTable";
import AddEmployeeForm from "../AddEmployeeForm/AddEmployeeForm";

/**
 * @description EmployeeList component displays a table of all employees with their details and provides
 * functionality to edit, delete, and view leave history for each employee.
 *
 * @returns {JSX.Element} A React component that renders the employee list table with action buttons
 */
const EmployeeList = () => {
  const currentUser = getCurrentUser();
  const dispatch = useDispatch();
  const { showEmployeeFormInList } = useSelector(
    (state: RootState) => state.hrDb
  );
  const { data: employees = [], isLoading } = useGetEmployeesQuery();
  const [updateEmployee] = useUpdateEmployeeMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();
  const [deleteLeaveRequestsOfAnEmployee] =
    useDeleteLeaveRequestsOfAnEmployeeMutation();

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
    const isConfirmed = confirm(
      `Are you sure to delete Employee with EID ${id}?`
    );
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
  function handleEditemployee(emp: Employee) {
    dispatch(setcurrentEmployeeInForm(emp));
    dispatch(setshowEmployeeFormInList(true));
  }
  function handleShowAddEmployeeForm() {
    dispatch(setshowEmployeeFormInList(true));
  }

  const columns = [
    {
      key: "id",
      label: "EID",
    },
    {
      key: "name",
      label: "Name",
    },
    {
      key: "email",
      label: "Email",
    },
    {
      key: "role",
      label: "Role",
    },
    {
      key: "managerId",
      label: "Manager",
      render: (emp: Employee) =>
        emp.managerId ? employeeMap[emp.managerId] : "Not Assigned Yet",
    },
    {
      key: "actions",
      label: "Actions",
      render: (emp: Employee) => (
        <>
          <span
            className="clickable-span"
            onClick={() => handleEditemployee(emp)}
          >
            <i className="fa-solid fa-user-pen"></i>
          </span>
          {" | "}
          {currentUser.id !== emp.id && (
            <span className="clickable-span" onClick={() => handleDelete(emp)}>
              <i className="fa fa-trash" aria-hidden="true"></i>
            </span>
          )}
        </>
      ),
    },
    {
      key: "leaveHistory",
      label: "View Leave History",
      render: (emp: Employee) => (
        <Link to={`/leave-history-by-hr?oneEmployeeId=${emp.id}`}>
          <i
            className="fa-solid fa-magnifying-glass"
            title="View Leave History"
          ></i>
        </Link>
      ),
    },
  ];

  return (
    <div className="page">
      <EDSidebar />

      <div className="list-container">
        <button
          onClick={() => handleShowAddEmployeeForm()}
          className="btn-blue"
        >
          + Add Employee{" "}
        </button>
        {showEmployeeFormInList && (
          <div className="backdrop">
            <AddEmployeeForm />
          </div>
        )}

        <CommonTable
          data={employees}
          columns={columns}
          isLoading={isLoading}
          emptyMessage="No employees found."
        />
      </div>
    </div>
  );
};

export default EmployeeList;
