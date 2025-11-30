import Login from "../Login/Login";

/**
 * Home Component
 * @component
 * @description The main entry point component that serves as the application's home page.
 * Currently renders the Login component as the primary content.
 * 
 * @returns {JSX.Element} A React Fragment containing the Login component
 *
 * @example
 * // Basic usage as the root component
 * <Home />
 */
export default function Home() {
  return (
   
    <>
     
      <Login />
    </>
  );
}