export type Role = 'HR' | 'Manager' | 'Employee';

export type Employee = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  managerId: string ;
  leaveBalance:number;
  paidLeavesTaken:number;
  unpaidLeavesTaken:number;
  selfReport?:boolean

};

// export type LeaveRequestStatus = 'CANCELLED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type LeaveRequest = {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  reason: string;
  leaveType: string;
  createdAt: string;
  status : LeaveRequestStatus;
  approvedBy ?:string;
};

export enum LeaveRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED'
}

export enum  EmployeeActions {
  MODIFY = 'MODIFY',
  CANCEL = 'CANCEL'
}