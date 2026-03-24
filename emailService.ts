import { Complaint, User } from '../types';

/**
 * Mock Email Service for the IIM Sirmaur Complaint Management System.
 * In a real production environment, this would call a backend API 
 * (e.g., using NodeMailer, SendGrid, or Firebase Cloud Functions) 
 * to send actual emails.
 */
export const emailService = {
  /**
   * Notify student that their complaint has been received
   */
  notifyComplaintReceived: async (complaint: Complaint, student: User) => {
    console.log(`[EMAIL] To: ${student.email}`);
    console.log(`[EMAIL] Subject: Complaint Received - ${complaint.complaintId}`);
    console.log(`[EMAIL] Body: Dear ${student.name}, your complaint regarding ${complaint.category} has been received and is being processed.`);
  },

  /**
   * Notify staff that a new task has been assigned to them
   */
  notifyTaskAssigned: async (complaint: Complaint, staff: User) => {
    console.log(`[EMAIL] To: ${staff.email}`);
    console.log(`[EMAIL] Subject: New Task Assigned - ${complaint.complaintId}`);
    console.log(`[EMAIL] Body: Dear ${staff.name}, a new ${complaint.category} task at ${complaint.hostel} Room ${complaint.room} has been assigned to you.`);
  },

  /**
   * Notify student that their complaint status has changed
   */
  notifyStatusUpdate: async (complaint: Complaint, student: User) => {
    console.log(`[EMAIL] To: ${student.email}`);
    console.log(`[EMAIL] Subject: Complaint Update - ${complaint.complaintId}`);
    console.log(`[EMAIL] Body: Dear ${student.name}, the status of your complaint (${complaint.complaintId}) has been updated to: ${complaint.status}.`);
  },

  /**
   * Notify student that their complaint has been resolved
   */
  notifyComplaintResolved: async (complaint: Complaint, student: User) => {
    console.log(`[EMAIL] To: ${student.email}`);
    console.log(`[EMAIL] Subject: Complaint Resolved - ${complaint.complaintId}`);
    console.log(`[EMAIL] Body: Dear ${student.name}, your complaint (${complaint.complaintId}) has been marked as Resolved. Please check and provide feedback if necessary.`);
  }
};
