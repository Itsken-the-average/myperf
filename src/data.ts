// The four sample accounts. Each one opens its own prototype after login.
// Passwords are demo values only.
import type { User } from "./types";

export const users: User[] = [
  { employeeId: "20249001", password: "ohrm123", name: "OHRM Admin", short: "OHRM Admin", subtitle: "Admin", initials: "OA", role: "OHRM", office: "OHRM", email: "ohrm@msunaawan.edu.ph" },
  { employeeId: "20249002", password: "ome123", name: "OME", short: "OME", subtitle: "Monitoring and Evaluation", initials: "OM", role: "OME", office: "OME", email: "ome@msunaawan.edu.ph" },
  { employeeId: "20249005", password: "dean123", name: "Delyn M. Bucay", short: "Delyn M. Bucay", subtitle: "Head of Office · OHRM", initials: "DB", role: "Dean", office: "OHRM", email: "dean@msunaawan.edu.ph" },
  { employeeId: "20240001", password: "faculty123", name: "Alfredo C. Vestas Jr.", short: "Alfredo C. Vestas Jr.", subtitle: "Employee · OHRM", initials: "AV", role: "Faculty", office: "OHRM", email: "employee@msunaawan.edu.ph" },
];

export const findUser = (id: string) => users.find((u) => u.employeeId === id.trim());
