export type DoctorSummary = {
  _id: string;
  isVerified: boolean;
  specialty: string;
  consultationFee: number;
  location: { city: string; address: string };
  department?: { name: string; slug: string; description?: string } | null;
  user: { name: string; avatarUrl?: string };
  rating: { averageRating: number; reviewCount: number };
};

export type DepartmentSummary = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  doctorCount?: number;
};

export type DoctorSearchResponse = {
  doctors: DoctorSummary[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export type DoctorProfile = DoctorSummary & {
  qualifications: string[];
  registrationNumber: string;
  clinicName?: string;
};

export type AvailableSlot = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  mode: "In-Person" | "Online";
  isBooked: boolean;
};
