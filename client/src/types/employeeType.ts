export interface EmployeeType{
    
    "employeeId": number,
    "employeeName": string,
    "username": string,
    "password": string,
    "role": string,
    "manager": string,
  
}

export interface EmployeeTypeProp{
    employee : EmployeeType,
}

export interface EmployeeRouteParams{
    employeeId:number
}

 