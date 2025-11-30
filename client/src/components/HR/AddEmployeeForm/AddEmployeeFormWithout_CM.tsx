import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { 
  useAddEmployeeMutation, 
  useGetEmployeeByRoleQuery, 
  useGetLastEIDQuery, 
  useUpdateEmployeeMutation, 
  useUpdateLastEIDMutation, 
  useGetEmployeesQuery
} from "../../../api/employeeEndpoints";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../../api/store";
import { setcurrentEmployeeInForm, setshowEmployeeFormInDb, setshowEmployeeFormInList } from "../../../api/slices/HRDbSlice";
import { setCurrentLeaveReq } from "../../../api/slices/leaveslice";
import type { Employee } from "../../../api/apiTypes";
import EDSidebar from "../../Employee/EDSidebar/EDSidebar";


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
  const navigate = useNavigate();
  const { currentEmployeeInForm, showEmployeeFormInDb, showEmployeeFormInList } = useSelector((state: RootState) => state.hrDb);
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"HR" | "Manager" | "Employee">("Employee");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");

  const { data: managers, isLoading: loadingManagers } = useGetEmployeeByRoleQuery(role !== "HR" ? "Manager" : "HR", {
    refetchOnMountOrArgChange: true
  });
  const [managerId, setManagerId] = useState<string>("");

  const { data: allEmployees } = useGetEmployeesQuery();
  const [addEmployee] = useAddEmployeeMutation();
  const [updateEmployee] = useUpdateEmployeeMutation();
  const [updateLastEID] = useUpdateLastEIDMutation();
  const { data: lastEID } = useGetLastEIDQuery();

  useEffect(() => {
    if (currentEmployeeInForm) {
      setName(currentEmployeeInForm.name);
      setEmail(currentEmployeeInForm.email);
      setRole(currentEmployeeInForm.role);
      setManagerId(currentEmployeeInForm.managerId);
      // Clear errors when loading existing employee
      setNameError("");
      setEmailError("");
    } else {
      resetForm();
    }
  }, [currentEmployeeInForm]);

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
    
    if (allEmployees) {
      const isNameExists = allEmployees.some(emp => 
        emp.name.toLowerCase() === name.toLowerCase() &&
        (!currentEmployeeInForm || emp.id !== currentEmployeeInForm.id)
      );
      
      if (isNameExists) {
        setNameError("Employee with this name already exists");
        return false;
      }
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
    if (!email) {
      setEmailError("Email is required");
      return false;
    }

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    }

    if (allEmployees) {
      const isEmailExists = allEmployees.some(emp => 
        emp.email.toLowerCase() === email.toLowerCase() &&
        (!currentEmployeeInForm || emp.id !== currentEmployeeInForm.id)
      );
      
      if (isEmailExists) {
        setEmailError("Employee with this email already exists");
        return false;
      }
    }
    
    setEmailError("");
    return true;
  };

   // Validate fields when they change
  useEffect(() => {
    if (name) validateName();
  }, [name, allEmployees, currentEmployeeInForm]);


  useEffect(() => {
    if (email) validateEmail();
  }, [email, allEmployees, currentEmployeeInForm]);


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
  function handleSetShowEmployeeForm(show: boolean) {
    dispatch(setshowEmployeeFormInDb(show));
    dispatch(setshowEmployeeFormInList(show));
  }

   /**
   * Sets the current employee being edited
   * @function
   * @param {Employee | null} emp - Employee data or null to clear
   */
  function handleSetCurrentEmployee(emp: Employee | null) {
    dispatch(setcurrentEmployeeInForm(emp));
  }


  /**
   * Handles form submission
   * @function
   * @param {React.FormEvent} e - Form submission event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields before submission
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    
    if (!isNameValid || !isEmailValid) {
      return;
    }

    try {
      if (currentEmployeeInForm) {
        await updateEmployee({ 
          id: currentEmployeeInForm.id!, 
          updates: { name, email, role, managerId } 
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
          "leaveBalance": 20,
          "paidLeavesTaken": 0,
          "unpaidLeavesTaken": 0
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


   /**
   * Handles role selection change
   * @function
   * @param {React.ChangeEvent<HTMLSelectElement>} e - Change event
   */
  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRole(e.target.value as any);
  };


   /**
   * Handles manager selection change
   * @function
   * @param {React.ChangeEvent<HTMLSelectElement>} e - Change event
   */
  const handleManagerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setManagerId(value);
  };

  /**
   * Checks if the form is valid for submission
   * @function
   * @returns {boolean} True if form is valid
   */
  const isFormValid = () => {
    if (!name || !email) return false;
    if (nameError || emailError) return false;
    if (!currentEmployeeInForm && !password) return false;
    return true;
  };

  return (
     <div className="page">
         <EDSidebar/>
      <div className="modal-container">
      <form onSubmit={handleSubmit} style={{ maxWidth: "400px", margin: "20px auto" }}>
        <h2>{currentEmployeeInForm ? "Update Employee" : "Add New Employee"}</h2>
        {currentEmployeeInForm && (
          <h3>{"EID : " + currentEmployeeInForm.id}</h3>
        )}
        <div>
          <label>Name:</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            onBlur={validateName}
            required 
          />
          {nameError && <div style={{ color: "red" }}>{nameError}</div>}
        </div>
        <div>
          <label>Email:</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            onBlur={validateEmail}
            required 
          />
          {emailError && <div style={{ color: "red" }}>{emailError}</div>}
        </div>

        {!currentEmployeeInForm && (
          <div>
            <label>Password:</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
        )}
        <div>
          <label>Role:</label>
          <select value={role} onChange={(e) => handleRoleChange(e)}>
            <option value="HR">HR</option>
            <option value="Manager">Manager</option>
            <option value="Employee">Employee</option>
          </select>
        </div>

        <div>
          <label>Select Manager:</label>
          {loadingManagers ? (
            <p>Loading...</p>
          ) : (
            <select value={managerId} onChange={handleManagerChange}>
              <option value="">-- Select Manager--</option>
              {managers?.map((manager) => (
                manager.id !== currentEmployeeInForm?.id &&
                <option key={manager.id} value={manager.id}>
                  {manager.name}
                </option>
              ))}
              {currentEmployeeInForm && (
                <option key={currentEmployeeInForm?.id} value={currentEmployeeInForm?.id}>
                  SELF
                </option>
              )}
            </select>
          )}
        </div>
        <button 
          type="submit"
          className="btn-sm"
          disabled={!isFormValid()}
        >
          {currentEmployeeInForm ? "Update" : "Add"}
        </button>
        <button
          type="button"
          className="btn-sm"
          onClick={() => {
            resetForm(); 
            handleSetShowEmployeeForm(false);
            handleSetCurrentEmployee(null);
          }}
        >
          Cancel
        </button>
      </form>
    </div>
    </div>
  );
};

export default AddEmployeeForm;
