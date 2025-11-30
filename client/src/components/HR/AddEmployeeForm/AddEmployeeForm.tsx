import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  useAddEmployeeMutation,
  useGetEmployeeByRoleQuery,
  useGetLastEIDQuery,
  useUpdateEmployeeMutation,
  useUpdateLastEIDMutation,
  useGetEmployeesQuery,
} from "../../../api/employeeEndpoints";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../api/store";
import {
  setcurrentEmployeeInForm,
  setshowEmployeeFormInDb,
  setshowEmployeeFormInList,
} from "../../../api/slices/HRDbSlice";
import { setCurrentLeaveReq } from "../../../api/slices/leaveslice";
import type { Employee } from "../../../api/apiTypes";
import EDSidebar from "../../Employee/EDSidebar/EDSidebar";
import CommonModal from "../../CommonModal/CommonModal";

interface FormField {
  label: string;
  name: string;
  value: string | number | boolean | Date | null;
  type?: "text" | "email" | "password" | "select";
  options?: Array<{ label: string; value: string }>;
  disabled?: boolean;
  error?: string;
}

/**
 * Add/Edit Employee Form Component
 * @component
 * @description A form component for adding new employees or editing existing ones.
 * Handles validation, role-based manager selection, and submission to the API.
 * @returns {JSX.Element} A modal form for employee management
 *
 * @example
 * // Basic usage
 * <AddEmployeeForm />
 */

const AddEmployeeForm = () => {
  const dispatch = useDispatch();
  const {
    currentEmployeeInForm,
    showEmployeeFormInDb,
    showEmployeeFormInList,
  } = useSelector((state: RootState) => state.hrDb);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"HR" | "Manager" | "Employee">("Employee");
  const [managerId, setManagerId] = useState<string>("");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");

  const { data: managers } = useGetEmployeeByRoleQuery(
    role !== "HR" ? "Manager" : "HR",
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const { data: allEmployees } = useGetEmployeesQuery();
  const [addEmployee] = useAddEmployeeMutation();
  const [updateEmployee] = useUpdateEmployeeMutation();
  const [updateLastEID] = useUpdateLastEIDMutation();
  const { data: lastEID } = useGetLastEIDQuery();

  // Reset form on edit mode change
  useEffect(() => {
    if (currentEmployeeInForm) {
      setName(currentEmployeeInForm.name);
      setEmail(currentEmployeeInForm.email);
      setRole(currentEmployeeInForm.role);
      setManagerId(currentEmployeeInForm.managerId);
      setNameError("");
      setEmailError("");
    } else {
      resetForm();
    }
  }, [currentEmployeeInForm]);

  useEffect(() => {
    if (!name) return;

    const timer = setTimeout(() => {
      validateName();
    }, 300);

    return () => clearTimeout(timer);
  }, [name, allEmployees, currentEmployeeInForm]);

  useEffect(() => {
    if (!email) return;

    const timer = setTimeout(() => {
      validateEmail();
    }, 300);

    return () => clearTimeout(timer);
  }, [email, allEmployees, currentEmployeeInForm]);

  /**
   * Validates the employee name, and uniqueness
   * @function
   * @returns {boolean} True if name is valid
   */

  const validateName = () => {
    if (!name) {
      setNameError("Name is required");
      return false;
    }

    if (
      allEmployees?.some(
        (emp) =>
          emp.name.toLowerCase() === name.toLowerCase() &&
          (!currentEmployeeInForm || emp.id !== currentEmployeeInForm.id)
      )
    ) {
      setNameError("Employee with this name already exists");
      return false;
    }

    setNameError("");
    return true;
  };

  /**
   * Validates the employee email and uniqueness
   * @function
   * @returns {boolean} True if email is valid
   */
  const validateEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      setEmailError("Email is required");
      return false;
    }

    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    }

    if (
      allEmployees?.some(
        (emp) =>
          emp.email.toLowerCase() === email.toLowerCase() &&
          (!currentEmployeeInForm || emp.id !== currentEmployeeInForm.id)
      )
    ) {
      setEmailError("Employee with this email already exists");
      return false;
    }

    setEmailError("");
    return true;
  };

  /**
   * Resets the form to its initial state
   * @function
   */
  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setRole("Employee");
    setManagerId("");
    setNameError("");
    setEmailError("");
  };

  /**
   * Controls the visibility of the employee form
   * @function
   * @param {boolean} show - Whether to show the form
   */
  const handleSetShowEmployeeForm = (show: boolean) => {
    dispatch(setshowEmployeeFormInDb(show));
    dispatch(setshowEmployeeFormInList(show));
  };

  /**
   * Sets the current employee being edited
   * @function
   * @param {Employee | null} emp - Employee data or null to clear
   */
  const handleSetCurrentEmployee = (emp: Employee | null) => {
    dispatch(setcurrentEmployeeInForm(emp));
  };

  /**
   * Handles form submission
   * @function
   * @param {React.FormEvent} e - Form submission event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    if (!isNameValid || !isEmailValid) return;

    try {
      if (currentEmployeeInForm) {
        await updateEmployee({
          id: currentEmployeeInForm.id!,
          updates: { name, email, role, managerId },
        });
      } else {
        if (!lastEID) return;
        const newEID = (parseInt(lastEID.value, 10) + 1).toString();
        await updateLastEID({ value: newEID });
        await addEmployee({
          id: newEID,
          name,
          email,
          password,
          role,
          managerId,
          leaveBalance: 20,
          paidLeavesTaken: 0,
          unpaidLeavesTaken: 0,
        });
      }

      resetForm();
      handleSetShowEmployeeForm(false);
      handleSetCurrentEmployee(null);
    } catch (error) {
      console.error("Failed to save employee", error);
      alert("Failed to save employee. Please try again.");
    }
  };

  const isFormValid = () => {
    if (!name || !email) return false;
    if (nameError || emailError) return false;
    if (!currentEmployeeInForm && !password) return false;
    return true;
  };

  const fields: FormField[] = [
    {
      label: "Name",
      name: "name",
      value: name,
      type: "text" as const,
      error: nameError,
    },
    {
      label: "Email",
      name: "email",
      value: email,
      type: "email" as const,
      error: emailError,
    },
  ];

  // Conditionally add Password field
  if (!currentEmployeeInForm) {
    fields.push({
      label: "Password",
      name: "password",
      value: password,
      type: "password" as const,
    });
  }

  // Always add Manager selection
  fields.push(
    {
      label: "Role",
      name: "role",
      value: role,
      type: "select" as const,
      options: [
        { label: "HR", value: "HR" },
        { label: "Manager", value: "Manager" },
        { label: "Employee", value: "Employee" },
      ],
    },
    {
      label: "Select Manager",
      name: "managerId",
      value: managerId,
      type: "select" as const,
      options: [
        { label: "-- Select Manager --", value: "" },
        ...(managers?.map((manager) => ({
          label: manager.name,
          value: manager.id,
        })) || []),
        ...(currentEmployeeInForm
          ? [
              {
                label: "SELF",
                value: currentEmployeeInForm.id,
              },
            ]
          : []),
      ],
    }
  );

  return (
    <div className="page">
      <EDSidebar />
      <CommonModal
        title={currentEmployeeInForm ? "Update Employee" : "Add New Employee"}
        isOpen={showEmployeeFormInDb || showEmployeeFormInList}
        onClose={() => {
          resetForm();
          handleSetShowEmployeeForm(false);
          handleSetCurrentEmployee(null);
        }}
        onSubmit={handleSubmit}
        submitText={currentEmployeeInForm ? "Update" : "Add"}
        disableSubmit={!isFormValid()}
        fields={fields}
        onFieldChange={(name, value) => {
          switch (name) {
            case "name":
              setName(value);
              setNameError(""); // Clear previous error

              break;

            case "email":
              setEmail(value);
              setEmailError("");

              break;
            case "password":
              setPassword(value);
              break;
            case "role":
              setRole(value as "HR" | "Manager" | "Employee");
              break;
            case "managerId":
              setManagerId(value);
              break;
          }
        }}
      />
    </div>
  );
};

export default AddEmployeeForm;
