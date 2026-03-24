import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, onSnapshot, updateDoc, doc, orderBy, serverTimestamp } from 'firebase/firestore';
import { Complaint, ComplaintStatus, User } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wrench, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  MapPin, 
  User as UserIcon, 
  ChevronRight,
  History,
  CheckCircle,
  Layers,
  X,
  Phone,
  Calendar,
  ArrowRight,
  Filter
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { toast } from 'sonner';

import { emailService } from '../services/emailService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const StaffDashboard: React.FC = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'Pending' | 'In Progress' | 'Resolved'>('all');

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'complaints'),
      where('assignedTo', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Complaint[];
      setComplaints(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'complaints');
      toast.error('Failed to load assignments');
    });

    return () => unsubscribe();
  }, [user]);

  const handleStatusUpdate = async (complaintId: string, status: ComplaintStatus) => {
    const loadingToast = toast.loading(`Updating status to ${status}...`);
    try {
      const complaint = complaints.find(c => c.id === complaintId);
      if (!complaint) return;

      const historyEntry = {
        status,
        timestamp: new Date(),
        updatedBy: user?.name || 'Staff'
      };

      const updateData: any = { 
        status,
        statusHistory: [...(complaint.statusHistory || []), historyEntry]
      };
      
      if (status === 'Resolved') {
        updateData.resolvedAt = serverTimestamp();
      }
      await updateDoc(doc(db, 'complaints', complaintId), updateData);

      toast.success(`Complaint ${status === 'Resolved' ? 'resolved' : 'updated'} successfully`, { id: loadingToast });

      // Notify student via mock email service
      if (complaint) {
        const mockStudent: User = {
          uid: complaint.userId,
          name: complaint.name,
          email: `${complaint.userId}@iimsirmaur.ac.in`,
          role: 'student'
        };

        if (status === 'Resolved') {
          await emailService.notifyComplaintResolved({ ...complaint, status }, mockStudent);
        } else {
          await emailService.notifyStatusUpdate({ ...complaint, status }, mockStudent);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'complaints');
      toast.error('Failed to update status', { id: loadingToast });
    }
  };

  const filteredComplaints = complaints.filter(c => filter === 'all' || c.status === filter);
  const pendingTasks = complaints.filter(c => c.status !== 'Resolved');
  const resolvedTasks = complaints.filter(c => c.status === 'Resolved');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Premium Header Section */}
      <div className="relative rounded-[2.5rem] overflow-hidden bg-iim-dark-blue min-h-[300px] flex items-center shadow-2xl">
        <div className="absolute inset-0">
          <img 
            src="https://www.iimsirmaur.ac.in/sites/default/files/banner/banner1.jpg" 
            alt="Campus" 
            className="w-full h-full object-cover opacity-30 scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-iim-dark-blue via-iim-dark-blue/80 to-transparent" />
        </div>
        
        <div className="relative z-10 px-10 md:px-16 py-12 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-iim-yellow/10 border border-iim-yellow/20 rounded-full">
              <span className="w-2 h-2 rounded-full bg-iim-yellow animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-iim-yellow">Staff Operations Portal</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-heading font-extrabold text-white tracking-tight leading-[1.1]">
              Excellence in <span className="text-gradient-gold">Service Delivery</span>
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 pt-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10">
                  <UserIcon className="text-iim-yellow" size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Technician</p>
                  <p className="text-white font-bold">{user?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10">
                  <Layers className="text-iim-yellow" size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Specialization</p>
                  <p className="text-white font-bold">{user?.staffCategory || 'General'}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
        
        {/* Stats Overlay */}
        <div className="absolute bottom-10 right-10 hidden lg:flex gap-4">
          <div className="premium-card p-6 bg-white/5 backdrop-blur-xl border-white/10 min-w-[160px]">
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Active Tasks</p>
            <p className="text-3xl font-heading font-extrabold text-white">{pendingTasks.length}</p>
          </div>
          <div className="premium-card p-6 bg-iim-yellow/10 backdrop-blur-xl border-iim-yellow/20 min-w-[160px]">
            <p className="text-[10px] font-bold text-iim-yellow/60 uppercase tracking-widest mb-1">Completed</p>
            <p className="text-3xl font-heading font-extrabold text-iim-yellow">{resolvedTasks.length}</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Task List */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-iim-blue/10 flex items-center justify-center text-iim-blue">
                <Wrench size={20} />
              </div>
              <h2 className="text-2xl font-heading font-extrabold text-stone-900 tracking-tight">Assignment Registry</h2>
            </div>
            
            <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-xl">
              {(['all', 'Pending', 'In Progress', 'Resolved'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                    filter === s ? "bg-white text-iim-blue shadow-sm" : "text-stone-400 hover:text-stone-600"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            {loading ? (
              <div className="premium-card p-20 text-center">
                <div className="w-12 h-12 border-4 border-iim-blue border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-stone-400 font-heading font-bold text-xs uppercase tracking-widest">Synchronizing Registry...</p>
              </div>
            ) : filteredComplaints.length === 0 ? (
              <div className="premium-card p-20 text-center border-dashed">
                <div className="w-20 h-20 bg-stone-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-stone-300">
                  <Filter size={40} />
                </div>
                <h4 className="text-xl font-heading font-bold text-stone-900 mb-2">No Tasks Found</h4>
                <p className="text-stone-500 font-medium">No assignments match your current filter criteria.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {filteredComplaints.map((complaint) => (
                  <motion.div
                    key={complaint.id}
                    layoutId={complaint.id}
                    className="premium-card group hover:border-iim-blue/30 transition-all cursor-pointer overflow-hidden"
                    onClick={() => setSelectedComplaint(complaint)}
                  >
                    <div className="p-8">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                        <div className="space-y-4 flex-1">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="premium-badge bg-stone-100 text-stone-500 border-stone-200">
                              {complaint.complaintId}
                            </span>
                            <span className="text-sm font-heading font-bold text-stone-900">{complaint.category}</span>
                            <div className={cn(
                              "premium-badge flex items-center gap-1.5",
                              complaint.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                              complaint.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                              'bg-emerald-50 text-emerald-700 border-emerald-100'
                            )}>
                              <span className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                complaint.status === 'Pending' ? 'bg-amber-500' : 
                                complaint.status === 'In Progress' ? 'bg-blue-500' : 'bg-emerald-500'
                              )} />
                              {complaint.status}
                            </div>
                          </div>
                          
                          <h3 className="text-xl font-heading font-bold text-stone-900 leading-tight group-hover:text-iim-blue transition-colors">
                            {complaint.description}
                          </h3>
                          
                          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
                            <div className="flex items-center gap-2.5 text-stone-500">
                              <MapPin size={16} className="text-iim-blue" />
                              <span className="text-sm font-semibold">{complaint.hostel} • Room {complaint.room}</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-stone-500">
                              <Calendar size={16} className="text-iim-blue" />
                              <span className="text-sm font-semibold">
                                {complaint.createdAt?.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-3 min-w-[180px]">
                          {complaint.status === 'Pending' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(complaint.id, 'In Progress');
                              }}
                              className="premium-button-primary py-3 text-[10px] flex items-center justify-center gap-2"
                            >
                              <Clock size={14} />
                              START WORK
                            </button>
                          )}
                          {complaint.status !== 'Resolved' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusUpdate(complaint.id, 'Resolved');
                              }}
                              className="w-full py-3 bg-emerald-600 text-white rounded-xl font-heading font-bold text-[10px] uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2"
                            >
                              <CheckCircle2 size={14} />
                              MARK RESOLVED
                            </button>
                          )}
                          {complaint.status === 'Resolved' && (
                            <div className="flex items-center justify-center gap-2 text-emerald-600 font-bold text-[10px] uppercase tracking-widest py-3 bg-emerald-50 rounded-xl border border-emerald-100">
                              <CheckCircle size={14} />
                              COMPLETED
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Insights & History */}
        <div className="space-y-10">
          {/* Quick Stats */}
          <div className="premium-card p-8 bg-iim-blue text-white shadow-xl shadow-iim-blue/20">
            <h3 className="text-lg font-heading font-bold mb-6 flex items-center gap-2">
              <AlertCircle size={20} className="text-iim-yellow" />
              Efficiency Metrics
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white/60">Completion Rate</span>
                <span className="text-lg font-bold">
                  {complaints.length > 0 ? Math.round((resolvedTasks.length / complaints.length) * 100) : 0}%
                </span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${complaints.length > 0 ? (resolvedTasks.length / complaints.length) * 100 : 0}%` }}
                  className="h-full bg-iim-yellow"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Avg Time</p>
                  <p className="text-lg font-bold">4.2h</p>
                </div>
                <div className="bg-white/5 rounded-xl p-4">
                  <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Feedback</p>
                  <p className="text-lg font-bold">4.9/5</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent History */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <History size={20} className="text-stone-400" />
              <h3 className="text-lg font-heading font-bold text-stone-900">Recent History</h3>
            </div>
            <div className="space-y-4">
              {resolvedTasks.slice(0, 4).map((c) => (
                <motion.div
                  key={c.id}
                  whileHover={{ x: 5 }}
                  className="premium-card p-5 hover:bg-stone-50 transition-all cursor-pointer group"
                  onClick={() => setSelectedComplaint(c)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
                        <CheckCircle2 size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-stone-900 truncate max-w-[120px]">{c.category}</p>
                        <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Room {c.room}</p>
                      </div>
                    </div>
                    <ArrowRight size={16} className="text-stone-300 group-hover:text-iim-blue transition-colors" />
                  </div>
                </motion.div>
              ))}
              {resolvedTasks.length === 0 && (
                <p className="text-center py-10 text-stone-400 text-xs font-bold uppercase tracking-widest border-2 border-dashed border-stone-100 rounded-2xl">
                  No history available
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Complaint Details Modal */}
      <AnimatePresence>
        {selectedComplaint && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedComplaint(null)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl p-0 overflow-hidden luxury-border"
            >
              <div className="p-10 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-10">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="premium-badge bg-iim-blue/5 text-iim-blue border-iim-blue/10">
                        {selectedComplaint.complaintId}
                      </span>
                      <h3 className="text-3xl font-heading font-extrabold text-stone-900 tracking-tight">
                        {selectedComplaint.category}
                      </h3>
                    </div>
                    <p className="text-stone-400 text-[10px] font-bold uppercase tracking-[0.2em]">
                      Detailed Task Specification
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedComplaint(null)} 
                    className="w-12 h-12 flex items-center justify-center hover:bg-stone-100 rounded-2xl transition-all text-stone-400"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-10">
                  <div className="premium-card p-8 bg-stone-50/50 border-stone-100">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-4">Problem Description</p>
                    <p className="text-stone-700 font-medium leading-relaxed text-lg italic">
                      "{selectedComplaint.description}"
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="premium-card p-6 border-stone-100">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-iim-blue/5 flex items-center justify-center text-iim-blue">
                          <UserIcon size={16} />
                        </div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Student Information</p>
                      </div>
                      <p className="text-lg font-bold text-stone-900">{selectedComplaint.name}</p>
                      <div className="flex items-center gap-2 mt-2 text-stone-500">
                        <Phone size={14} />
                        <span className="text-sm font-semibold">{selectedComplaint.mobile}</span>
                      </div>
                      <p className="text-xs text-stone-400 mt-1 font-medium">{selectedComplaint.regNo}</p>
                    </div>
                    
                    <div className="premium-card p-6 border-stone-100">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-iim-blue/5 flex items-center justify-center text-iim-blue">
                          <MapPin size={16} />
                        </div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Location Details</p>
                      </div>
                      <p className="text-lg font-bold text-stone-900">{selectedComplaint.hostel}</p>
                      <p className="text-sm font-semibold text-stone-500 mt-1">Floor {selectedComplaint.floor} • Room {selectedComplaint.room}</p>
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="space-y-6">
                    <h4 className="text-sm font-heading font-bold text-stone-900 flex items-center gap-2">
                      <History size={16} className="text-iim-blue" />
                      Activity Log
                    </h4>
                    <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-stone-100">
                      {selectedComplaint.statusHistory?.map((history, idx) => (
                        <div key={idx} className="relative">
                          <div className="absolute -left-[25px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-iim-blue shadow-sm" />
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <p className="text-sm font-bold text-stone-900">{history.status}</p>
                            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">
                              {history.timestamp?.toDate ? history.timestamp.toDate().toLocaleString('en-IN') : new Date(history.timestamp).toLocaleString('en-IN')}
                            </p>
                          </div>
                          <p className="text-xs text-stone-500 mt-1">Action by {history.updatedBy}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Modal Actions */}
                  {selectedComplaint.status !== 'Resolved' && (
                    <div className="pt-8 border-t border-stone-100 flex flex-col sm:flex-row gap-4">
                      {selectedComplaint.status === 'Pending' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStatusUpdate(selectedComplaint.id, 'In Progress');
                            setSelectedComplaint(null);
                          }}
                          className="flex-1 premium-button-primary py-4 flex items-center justify-center gap-3"
                        >
                          <Clock size={18} />
                          COMMENCE WORK
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusUpdate(selectedComplaint.id, 'Resolved');
                          setSelectedComplaint(null);
                        }}
                        className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-heading font-bold text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 border-b-4 border-emerald-800 flex items-center justify-center gap-3"
                      >
                        <CheckCircle2 size={18} />
                        MARK AS RESOLVED
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StaffDashboard;
