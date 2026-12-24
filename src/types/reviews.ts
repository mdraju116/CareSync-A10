export type PublicReview = {
  _id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  patient: { displayName: string } | null;
  doctor: { displayName: string; specialty: string } | null;
};

export type PublicReviewList = {
  reviews: PublicReview[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export type PatientReviewSummary = {
  appointment: string;
};
