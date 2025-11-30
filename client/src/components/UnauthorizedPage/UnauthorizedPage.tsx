
import React from "react";
import { Link } from "react-router-dom";

/**
 * @description Component that displays an unauthorized access message (403 error).
 * Shown when users attempt to access routes they don't have permission to view.
 * Includes a link to navigate back to the home page.
 * 
 * @returns {React.ReactElement} A React component that renders the unauthorized access message
 */
const UnauthorizedPage: React.FC = () => {
  return (
    <div>
      <h1>403 - Unauthorized</h1>
      <p>You don't to view this page.</p>
      <Link to="/">Go back home</Link>
    </div>
  );
};

export default UnauthorizedPage;