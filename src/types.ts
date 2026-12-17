// The four MyPerf users, one for each prototype.
export type Role = "OHRM" | "OME" | "Dean" | "Faculty";

export interface User {
  employeeId: string;   // login uses the employee ID
  password: string;     // DEMO ONLY: a fake sample password
  name: string;
  short: string;
  subtitle: string;
  initials: string;
  role: Role;
  office: string;
  email: string;
}
