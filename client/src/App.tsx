
// import './App.css'

import { createBrowserRouter, RouterProvider } from "react-router-dom"
import Home from "./components/Home/Home"
import employeeRoutes from "./routes/employeeRoutes";
import hrRoutes from "./routes/hrRoutes";
import PublicRoute from "./routes/PublicRoute";
import { useEffect, useState } from "react";
import managerRoutes from "./routes/managerRoutes";

function App() {
  // In your main App component or layout components
const [authChecked, setAuthChecked] = useState(false);

// useEffect(() => {
//   const handleStorageChange = () => {
//     setAuthChecked(prev => !prev); // Toggle to force re-render
//   };

//   window.addEventListener('storage', handleStorageChange);
//   return () => window.removeEventListener('storage', handleStorageChange);
// }, []);
  let router= createBrowserRouter([
    {
      path:"/",
      element:(
        <PublicRoute>
            <Home key={"home"}/>
        </PublicRoute>
      ),
      
      
    },
    ...employeeRoutes,
    ...managerRoutes,
    ...hrRoutes
  ]);
  return (
     <RouterProvider router={router}></RouterProvider>
  )
}

export default App
