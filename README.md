# 📅 Leave Management System

A web-based Leave Management System built using **React with TypeScript**, managed with **Redux Toolkit (RTK)** and **RTK Query**, and powered by a **`json-server`** backend. This system supports role-based access for Employees, Managers, and HR, with features like leave application, approval workflow, and employee management.

## 🧩 Features

### ✅ Role-Based Access Control

- **Employee**
  - View leave balance
  - Apply for leave
  - View leave history/status
- **Manager**
  - View team members' leave requests
  - Approve/Reject leave applications
- **HR**
  - Full access to all employee data
  - Add/Edit/Delete employees
  - Assign roles and managers

### 🔐 Authentication & Authorization

- Email-based login
- Protected routes based on user roles
- Session persistence using `localStorage`

### 📝 Leave Management

- Apply leave with date range, type, and reason
- Leave status tracking: Pending, Approved, Rejected
- Leave balance of 20 days per employee
- Balance updates persist across sessions

### 👥 Employee Management (HR Only)

- Add/edit/remove employees
- Assign/change manager or role

## 🛠️ Tech Stack

- **Frontend**: [Vite](https://vitejs.dev/) + React + TypeScript
- **State Management**: Redux Toolkit + RTK Query
- **Backend**: [json-server](https://github.com/typicode/json-server) (mock REST API)
- **Database**: Local JSON file (`src/database/employees.json`)
- **Styling**: CSS

## 📦 How to Run the Project

### 1. Clone the Repository

clone the repo
cd leave-management-system

### 2. Start the Backend (json-server)

Ensure you have json-server installed globally:

npm install -g json-server

Start the mock API server:

npx json-server --watch src/database/employees.json --port 3000

This will start a REST API at http://localhost:3000

### 3. Install Dependencies

npm install

### 4. Start the Vite Development Server

npm run dev

The app will be available at  
http://localhost:5173

Port may vary slightly depending on what's already running

## 🧪 Testing the App

### Default Login Credentials (for demo/testing)

| Role     | Email    | Password |
| -------- | -------- | -------- |
| Employee | a@t.com  | 111      |
| Manager  | m@t.com  | 111      |
| HR       | hr@t.com | 111      |
