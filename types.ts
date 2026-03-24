export type UserRole = 'student' | 'staff' | 'admin';

export interface User {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  hostel?: string;
  floor?: string;
  room?: string;
  regNo?: string;
  staffCategory?: string;
  dob?: string;
  bloodGroup?: string;
  mobile?: string;
  address?: string;
}

export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved';

export interface Complaint {
  id: string; // Firestore document ID
  complaintId: string; // Short ID like C23
  userId: string;
  name: string;
  regNo?: string;
  mobile?: string;
  hostel: string;
  floor: string;
  room: string;
  category: string;
  description: string;
  status: ComplaintStatus;
  assignedTo?: string;
  assignedStaffName?: string;
  createdAt: any; // Firestore Timestamp
  resolvedAt?: any; // Firestore Timestamp
  feedback?: {
    rating: number;
    comment: string;
    createdAt: any;
  };
  statusHistory?: {
    status: ComplaintStatus;
    timestamp: any;
    updatedBy: string;
  }[];
}
