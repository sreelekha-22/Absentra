import { useState } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";
import { useLoginEmployeeMutation } from "../../api/employeeEndpoints";


/**
 * @description Login component that handles user authentication and redirects to appropriate dashboard
 * based on the user's role (Employee, Manager, or HR). Manages form state, validation, and login errors.
 * 
 * @returns {JSX.Element} A React component that renders a login form with email and password fields,
 * submit button, and error message display.
 */
export default function Login() {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Use mutation instead of query
  const [loginEmployee, { isLoading }] = useLoginEmployeeMutation();


   /**
   * @description Handles the login process including validation, API call, and navigation
   * @param {FormData} formData - The form data containing email and password
   * @returns {Promise<void>}
   */
  const handleUserLogin = async (formData: FormData) => {
    const userEmail = formData.get("email") as string;
    const userPassword = formData.get("password") as string;

    setErrorMsg("");

    if (!userEmail || !userPassword) {
      setErrorMsg("Email and password are required.");
      return;
    }

    try {
      const result = await loginEmployee({ email: userEmail, password: userPassword }).unwrap();

      if (!result || result.length === 0) {
        setErrorMsg("Invalid email or password.");
        return;
      }

      const matchedEmployee = result[0];

      localStorage.setItem("currentEmployee", JSON.stringify(matchedEmployee));

      switch (matchedEmployee.role) {
        case "Employee":
          navigate(`/employee/dashboard`);
          break;
        case "Manager":
          navigate(`/manager/dashboard`);
          break;
        case "HR":
          navigate(`/hr/dashboard`);
          break;
        default:
          navigate("/");
          break;
      }
    } catch (error) {
      setErrorMsg("Error logging in. Please try again.");
      console.error("Login failed", error);
    }
  };

  return (
    <div className="center">
      <form
        name="loginForm"
        onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          handleUserLogin(formData);
        }}
      >
        <div className="login-form">
          <div className="input-container">
            <label htmlFor="email" className="input-label">Email</label>
            <input
              type="email"
              name="email"
              className="input-box"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-container">
            <label htmlFor="password" className="input-label">Password</label>
            <input
              type="password"
              name="password"
              className="input-box"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="button" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </button>

          {errorMsg && <p className="error-msg">{errorMsg}</p>}
        </div>
      </form>
    </div>
  );
}
