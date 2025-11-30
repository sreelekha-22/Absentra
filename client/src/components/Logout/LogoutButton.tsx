import { useNavigate } from "react-router-dom";
import './LogoutButton.css';

/**
 * @description A button component that handles user logout functionality.
 * Removes the current employee from localStorage, navigates to the home page,
 * and refreshes the application to clear any remaining state.
 * 
 * @returns {JSX.Element} A red-styled button element with logout functionality.
 */
const LogoutButton = () => {
  const navigate = useNavigate();



   /**
   * @description Handles the logout process by:
   * 1. Removing the current employee from localStorage
   * 2. Navigating to the home page ("/")
   * 3. Reloading the page to reset application state
   * 
   * @returns {void}
   */
  const handleLogout = () => {
    localStorage.removeItem("currentEmployee");
    navigate("/");
    window.location.reload();
  };

  return <button className="btn-red" onClick={handleLogout}>Logout</button>;
};

export default LogoutButton;