export type UserRole = "User" | "Operator" | "Admin";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
};

export type DoctorRegistration = {
  specialty: string;
  departmentId: string;
  qualifications: string[];
  registrationNumber: string;
  consultationFee: number;
  location: { city: string; address: string };
  clinicName?: string;
};

export type RegisterAccount = {
  name: string;
  email: string;
  password: string;
  role: "User" | "Operator";
  phone?: string;
  doctor?: DoctorRegistration;
};
