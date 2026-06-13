export interface JWTPayload {
  id: string;
  email: string;
  role: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginationQuery {
  page: number;
  limit: number;
  skip: number;
}

export interface BatchStats {
  batchId: string;
  batchName: string;
  totalStudents: number;
  paidStudents: number;
  pendingStudents: number;
  monthlyCollection: number;
}

export interface DashboardStats {
  totalStudents: number;
  activeStudents: number;
  totalRevenue: number;
  pendingRevenue: number;
  thisMonthCollection: number;
  batchStats: BatchStats[];
}

export interface StudentCreateInput {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: string;
  joiningDate: Date;
  batchId: string;
  fatherName: string;
  motherName: string;
  email: string;
  mobileNumber: string;
  whatsappNumber: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface PaymentCreateInput {
  studentId: string;
  parentId: string;
  amount: number;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  paymentMethod?: string;
  utrNumber?: string;
}
