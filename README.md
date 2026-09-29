# 📅 Absentra

Absentra - A web-based Leave Management System built using **React with TypeScript**, managed with **Redux Toolkit (RTK)** and **RTK Query**, and powered by a **`json-server`** backend. This system supports role-based access for Employees, Managers, and HR, with features like leave application, approval workflow, and employee management.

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
- Leave status tracking: Pending, Approved, Rejected, Cancelled
- Leave balance seeded at 20 days (the seed data also includes an employee at 16 after 4 paid days taken)
- Balance updates persist across sessions (current user kept in `localStorage`)

### 👥 Employee Management (HR Only)

- Add/edit/remove employees
- Assign/change manager or role

## 🛠️ Tech Stack

- **Frontend**: [Vite](https://vitejs.dev/) 6 + React 19 + TypeScript 5.8
- **State Management**: Redux Toolkit 2 + RTK Query (imported from `@reduxjs/toolkit/query/react`)
- **Routing**: react-router-dom 7
- **Backend**: [json-server](https://github.com/typicode/json-server) (mock REST API on port 3000)
- **Database**: Local JSON file (`server/employees.json`)
- **Styling**: plain CSS

> Note: RTK Query ships **inside** `@reduxjs/toolkit` (v1.9+). There is no separate
> `@reduxjs/query` package to install.

## 📦 How to Run the Project

### 1. Clone the Repository

clone the repo
cd leave-management-system

### 2. Start the Backend (json-server)

Ensure you have json-server installed globally:

npm install -g json-server

Start the mock API server:

npx json-server --watch server/employees.json --port 3000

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

Seeded in `server/employees.json`:

| Role     | Email       | Password | Notes |
| -------- | ----------- | -------- | ----- |
| Employee | a@t.com     | 111      | balance 20 |
| Employee | b@t.com     | 111      | balance 20, role `Manager` |
| Manager  | m@t.com     | 111      | balance 16, 4 paid days taken |
| HR       | hr@test.com | 111      | balance 20 |

> `hr@test.com` is spelled differently from the other accounts — that is how it is seeded, not a typo
> in this README.
