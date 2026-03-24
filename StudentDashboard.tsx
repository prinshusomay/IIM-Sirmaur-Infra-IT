import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, orderBy, limit, getDocs, updateDoc, doc } from 'firebase/firestore';
import { Complaint, ComplaintStatus } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { 
  Plus, 
  History, 
  MapPin, 
  User as UserIcon, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  ChevronRight, 
  X,
  Send,
  Wrench,
  Droplets,
  Zap,
  Building2,
  Edit3,
  Star
} from 'lucide-react';

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { emailService } from '../services/emailService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CATEGORIES = [
  { id: 'Electrical', icon: Zap, color: 'text-amber-500 bg-amber-50' },
  { id: 'Plumbing', icon: Droplets, color: 'text-blue-500 bg-blue-50' },
  { id: 'Infrastructure', icon: Building2, color: 'text-emerald-500 bg-emerald-50' },
  { id: 'IT/Network', icon: Zap, color: 'text-purple-500 bg-purple-50' },
  { id: 'Other', icon: AlertCircle, color: 'text-stone-500 bg-stone-50' }
];

const StudentDashboard: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [showForcedLocation, setShowForcedLocation] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && (!user.hostel || !user.room)) {
      setShowForcedLocation(true);
    } else {
      setShowForcedLocation(false);
    }
  }, [user]);

  // Form state
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Feedback state
  const [rating, setRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'complaints'),
      where('userId', '==', user.uid),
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
    });

    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !category || !description) return;

    setSubmitting(true);
    const loadingToast = toast.loading('Submitting your complaint...');
    try {
      // Generate a short ID like C23
      const complaintId = `C${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
      
      const newComplaintData = {
        complaintId,
        userId: user.uid,
        name: user.name,
        regNo: user.regNo,
        mobile: user.mobile,
        hostel: user.hostel!,
        floor: user.floor!,
        room: user.room!,
        category,
        description,
        status: 'Pending' as ComplaintStatus,
        createdAt: serverTimestamp(),
        statusHistory: [{
          status: 'Pending' as ComplaintStatus,
          timestamp: new Date(),
          updatedBy: 'System'
        }]
      };

      const docRef = await addDoc(collection(db, 'complaints'), newComplaintData);

      // Notify student via mock email service
      const complaint: Complaint = {
        id: docRef.id,
        ...newComplaintData,
        createdAt: { toDate: () => new Date() } // Mock timestamp for email
      };
      await emailService.notifyComplaintReceived(complaint, user);

      toast.success('Complaint submitted successfully!', {
        id: loadingToast,
        description: `Your complaint ID is ${complaintId}. We'll notify you of updates.`,
      });

      setIsFormOpen(false);
      setCategory('');
      setDescription('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'complaints');
      toast.error('Failed to submit complaint', { id: loadingToast });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint || !rating) return;

    setSubmittingFeedback(true);
    const loadingToast = toast.loading('Submitting feedback...');
    try {
      const complaintRef = doc(db, 'complaints', selectedComplaint.id);
      await updateDoc(complaintRef, {
        feedback: {
          rating,
          comment: feedbackComment,
          createdAt: serverTimestamp()
        }
      });
      setSelectedComplaint(null);
      setRating(0);
      setFeedbackComment('');
      toast.success('Feedback submitted!', {
        id: loadingToast,
        description: 'Thank you for helping us improve our services.',
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'complaints');
      toast.error('Failed to submit feedback', { id: loadingToast });
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const getStatusIcon = (status: ComplaintStatus) => {
    switch (status) {
      case 'Pending': return <Clock className="text-amber-500" size={18} />;
      case 'In Progress': return <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}><Wrench className="text-blue-500" size={18} /></motion.div>;
      case 'Resolved': return <CheckCircle2 className="text-emerald-500" size={18} />;
    }
  };

  const getStatusColor = (status: ComplaintStatus) => {
    switch (status) {
      case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'In Progress': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Resolved': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    }
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Section */}
      <div className="relative -mx-6 lg:-mx-8 -mt-8 h-72 md:h-96 overflow-hidden mb-16">
        <div className="absolute inset-0">
          <img 
            src="https://www.iimsirmaur.ac.in/sites/default/files/banner/banner1.jpg" 
            alt="IIM Sirmaur Campus" 
            className="w-full h-full object-cover scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-iim-blue/90 via-iim-blue/60 to-transparent backdrop-blur-[1px]" />
        </div>
        <div className="relative h-full max-w-7xl mx-auto px-6 lg:px-8 flex flex-col justify-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 bg-iim-yellow/20 backdrop-blur-md border border-iim-yellow/30 text-iim-yellow px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em]">
              <Zap size={12} className="fill-iim-yellow" />
              Student Portal
            </div>
            <h2 className="text-5xl md:text-7xl font-heading font-extrabold text-white tracking-tight leading-[1.1]">
              Welcome, <br />
              <span className="text-iim-yellow">{user?.name?.split(' ')[0]}</span>
            </h2>
            <p className="text-blue-50/70 max-w-xl text-lg font-medium leading-relaxed">
              Experience seamless campus management. Report issues, track resolutions, and manage your profile with ease.
            </p>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-stone-50 dark:from-stone-950 to-transparent" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-iim-blue rounded-3xl flex items-center justify-center text-iim-yellow shadow-2xl shadow-iim-blue/30 rotate-3">
            <UserIcon size={32} />
          </div>
          <div>
            <h3 className="text-3xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">Dashboard</h3>
            <p className="text-stone-500 dark:text-stone-400 flex items-center gap-2 text-sm font-semibold mt-1">
              <MapPin size={14} className="text-iim-blue" />
              <span>{user?.hostel} • Floor {user?.floor} • Room {user?.room}</span>
              <button 
                onClick={() => setIsEditingLocation(true)}
                className="ml-3 text-iim-blue dark:text-iim-yellow hover:underline underline-offset-4 font-bold text-xs uppercase tracking-widest"
              >
                Update
              </button>
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="premium-button-primary group"
        >
          <div className="flex items-center gap-3">
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-500" />
            <span>New Complaint</span>
          </div>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-16">
        <StatCard 
          label="Total Submitted" 
          value={complaints.length} 
          icon={<History size={24} />} 
          color="bg-white dark:bg-stone-900"
        />
        <StatCard 
          label="Pending Issues" 
          value={complaints.filter(c => c.status === 'Pending').length} 
          icon={<Clock size={24} />} 
          color="bg-amber-50/50 dark:bg-amber-900/10"
          iconColor="text-amber-500"
        />
        <StatCard 
          label="Resolved" 
          value={complaints.filter(c => c.status === 'Resolved').length} 
          icon={<CheckCircle2 size={24} />} 
          color="bg-emerald-50/50 dark:bg-emerald-900/10"
          iconColor="text-emerald-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Profile Section */}
        <div className="lg:col-span-1">
          <div className="premium-card h-full overflow-hidden">
            <div className="bg-iim-blue px-8 py-6 flex items-center justify-between">
              <h3 className="text-white font-heading font-bold text-sm tracking-widest uppercase flex items-center gap-3">
                <UserIcon size={18} className="text-iim-yellow" />
                Profile
              </h3>
              <button 
                onClick={() => setIsEditingLocation(true)}
                className="p-2 bg-white/10 rounded-xl text-iim-yellow hover:bg-white/20 transition-all"
              >
                <Edit3 size={18} />
              </button>
            </div>
            
            <div className="p-8 space-y-8">
              <div className="flex flex-col items-center pb-8 border-b border-stone-100 dark:border-stone-800">
                <div className="w-28 h-28 bg-stone-50 dark:bg-stone-800 rounded-full flex items-center justify-center text-stone-300 dark:text-stone-600 mb-6 border-8 border-white dark:border-stone-900 shadow-premium">
                  <UserIcon size={56} />
                </div>
                <h4 className="text-2xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">{user?.name}</h4>
                <p className="text-xs font-bold text-iim-blue dark:text-iim-yellow uppercase tracking-[0.3em] mt-2">{user?.regNo}</p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <ProfileItem label="Date of Birth" value={user?.dob} />
                <ProfileItem label="Blood Group" value={user?.bloodGroup} />
                <ProfileItem label="Mobile" value={user?.mobile} />
                <ProfileItem label="Email" value={user?.email} />
                <ProfileItem label="Address" value={user?.address} className="md:col-span-1" />
              </div>
            </div>
          </div>
        </div>

        {/* Complaints List */}
        <div className="lg:col-span-2">
          <div className="premium-card h-full overflow-hidden flex flex-col">
            <div className="px-10 py-8 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-stone-50/30 dark:bg-stone-900/30">
              <h3 className="font-heading font-extrabold text-stone-900 dark:text-white text-lg tracking-tight flex items-center gap-3">
                <History size={22} className="text-iim-blue dark:text-iim-yellow" />
                Recent Activity
              </h3>
              <div className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em]">
                {complaints.length} Records Found
              </div>
            </div>
            
            <div className="flex-1 divide-y divide-stone-100 dark:divide-stone-800">
              {loading ? (
                <div className="p-20 text-center">
                  <div className="w-12 h-12 border-4 border-iim-blue/10 border-t-iim-blue rounded-full animate-spin mx-auto mb-6" />
                  <p className="text-stone-400 font-bold text-xs uppercase tracking-widest">Syncing Data...</p>
                </div>
              ) : complaints.length === 0 ? (
                <div className="p-20 text-center">
                  <div className="w-24 h-24 bg-stone-50 dark:bg-stone-900 rounded-full flex items-center justify-center mx-auto mb-8 text-stone-200 dark:text-stone-800">
                    <History size={48} />
                  </div>
                  <h4 className="text-xl font-heading font-bold text-stone-900 dark:text-white mb-3">No Complaints Yet</h4>
                  <p className="text-stone-500 dark:text-stone-400 max-w-xs mx-auto text-sm font-medium leading-relaxed">Your activity will appear here once you submit your first complaint.</p>
                </div>
              ) : (
                complaints.slice(0, 5).map((complaint, idx) => (
                  <motion.div
                    key={complaint.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    onClick={() => setSelectedComplaint(complaint)}
                    className="p-10 hover:bg-stone-50/50 dark:hover:bg-stone-800/30 transition-all group cursor-pointer"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8">
                      <div className="flex items-start gap-6">
                        <div className={cn(
                          "w-16 h-16 rounded-2xl flex items-center justify-center shadow-premium transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3",
                          CATEGORIES.find(cat => cat.id === complaint.category)?.color || 'bg-stone-100 text-stone-500'
                        )}>
                          {(() => {
                            const Icon = CATEGORIES.find(cat => cat.id === complaint.category)?.icon || AlertCircle;
                            return <Icon size={28} />;
                          })()}
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-4">
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-iim-blue dark:text-iim-yellow bg-iim-blue/5 dark:bg-iim-yellow/5 px-3 py-1 rounded-lg">{complaint.complaintId}</span>
                            <span className="text-sm font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">{complaint.category}</span>
                          </div>
                          <p className="text-stone-600 dark:text-stone-400 text-sm font-medium line-clamp-1 leading-relaxed">{complaint.description}</p>
                          <div className="flex items-center gap-6 pt-1">
                            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest flex items-center gap-2">
                              <Clock size={12} />
                              {complaint.createdAt?.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                            <div className={cn(
                              "px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border flex items-center gap-2",
                              getStatusColor(complaint.status)
                            )}>
                              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                              {complaint.status}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="hidden sm:block">
                        <div className="w-12 h-12 rounded-2xl bg-stone-50 dark:bg-stone-800 flex items-center justify-center group-hover:bg-iim-blue group-hover:text-white dark:group-hover:bg-iim-yellow dark:group-hover:text-iim-dark-blue transition-all duration-500 shadow-sm">
                          <ChevronRight size={24} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
            {complaints.length > 5 && (
              <div className="p-6 bg-stone-50/30 dark:bg-stone-900/30 border-t border-stone-100 dark:border-stone-800 text-center">
                <button className="text-iim-blue dark:text-iim-yellow hover:underline underline-offset-8 text-[10px] font-bold uppercase tracking-[0.3em] transition-all">View All Activity</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Forced Location Setup Modal */}
      <AnimatePresence>
        {showForcedLocation && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-iim-blue/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="relative w-full max-w-2xl bg-white dark:bg-stone-900 rounded-[3rem] shadow-2xl p-12 overflow-hidden border border-white/20 dark:border-stone-800"
            >
              <div className="text-center mb-12">
                <div className="w-20 h-20 bg-iim-yellow rounded-3xl flex items-center justify-center text-iim-blue mx-auto mb-6 shadow-xl shadow-iim-yellow/20">
                  <MapPin size={40} />
                </div>
                <h3 className="text-3xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">Set Your Location</h3>
                <p className="text-stone-500 dark:text-stone-400 mt-3 font-medium">Please provide your hostel details to continue.</p>
              </div>
              
              <ProfileUpdateForm onComplete={() => setShowForcedLocation(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* New Complaint Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-xl bg-white dark:bg-stone-900 rounded-[3rem] shadow-2xl p-12 overflow-hidden border border-white/20 dark:border-stone-800"
            >
              <div className="flex items-center justify-between mb-12">
                <div>
                  <h3 className="text-3xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">New Complaint</h3>
                  <div className="h-1.5 w-16 bg-iim-yellow mt-3 rounded-full" />
                </div>
                <button onClick={() => setIsFormOpen(false)} className="p-3 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-2xl transition-all">
                  <X size={24} className="text-stone-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-10">
                <div className="space-y-6">
                  <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 ml-2">Select Category</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={cn(
                          "flex flex-col items-center gap-4 p-6 rounded-3xl border-2 transition-all duration-500 text-[10px] font-bold uppercase tracking-widest",
                          category === cat.id 
                            ? "bg-iim-blue text-white border-iim-blue shadow-2xl shadow-iim-blue/30 scale-105" 
                            : "bg-stone-50 dark:bg-stone-800 text-stone-500 border-transparent hover:border-iim-blue/20"
                        )}
                      >
                        <cat.icon size={24} className={cn(category === cat.id ? "text-iim-yellow" : "text-stone-400")} />
                        {cat.id}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 ml-2">Issue Description</label>
                  <textarea
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the issue in detail..."
                    rows={4}
                    className="premium-input resize-none"
                  />
                </div>

                <div className="bg-iim-blue/5 dark:bg-iim-blue/10 rounded-[2rem] p-8 border border-iim-blue/10 flex items-center gap-6">
                  <div className="w-14 h-14 bg-white dark:bg-stone-800 rounded-2xl flex items-center justify-center text-iim-blue dark:text-iim-yellow shadow-premium">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-iim-blue/60 dark:text-iim-yellow/60 mb-1.5">Current Location</p>
                    <p className="text-lg font-bold text-iim-dark-blue dark:text-white tracking-tight">
                      {user?.hostel} • Floor {user?.floor} • Room {user?.room}
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !category || !description}
                  className="premium-button-primary w-full group"
                >
                  <div className="flex items-center justify-center gap-4">
                    {submitting ? (
                      <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        <span>Submit Complaint</span>
                      </>
                    )}
                  </div>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Update Profile Modal */}
      <AnimatePresence>
        {isEditingLocation && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditingLocation(false)}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-2xl bg-white dark:bg-stone-900 rounded-[3rem] shadow-2xl p-12 max-h-[90vh] overflow-y-auto border border-white/20 dark:border-stone-800"
            >
              <div className="flex items-center justify-between mb-12">
                <div>
                  <h3 className="text-3xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">Update Profile</h3>
                  <div className="h-1.5 w-16 bg-iim-yellow mt-3 rounded-full" />
                </div>
                <button onClick={() => setIsEditingLocation(false)} className="p-3 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-2xl transition-all">
                  <X size={24} className="text-stone-500" />
                </button>
              </div>
              
              <ProfileUpdateForm onComplete={() => setIsEditingLocation(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Complaint Details & Feedback Modal */}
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
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-3xl bg-white dark:bg-stone-900 rounded-[3rem] shadow-2xl p-0 overflow-hidden border border-white/20 dark:border-stone-800"
            >
              <div className="p-12 max-h-[85vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-12">
                  <div>
                    <div className="flex items-center gap-4 mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-iim-blue dark:text-iim-yellow bg-iim-blue/5 dark:bg-iim-yellow/5 px-4 py-1.5 rounded-xl">{selectedComplaint.complaintId}</span>
                      <h3 className="text-3xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">{selectedComplaint.category}</h3>
                    </div>
                    <p className="text-stone-400 dark:text-stone-500 text-[10px] font-bold uppercase tracking-[0.2em]">
                      Submitted on {selectedComplaint.createdAt?.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <button onClick={() => setSelectedComplaint(null)} className="p-3 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-2xl transition-all">
                    <X size={24} className="text-stone-500" />
                  </button>
                </div>

                <div className="space-y-12">
                  <div className="bg-stone-50 dark:bg-stone-800/50 rounded-[2rem] p-10 border border-stone-100 dark:border-stone-800">
                    <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-6">Description</p>
                    <p className="text-stone-700 dark:text-stone-300 font-medium leading-relaxed text-lg">{selectedComplaint.description}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-stone-50 dark:bg-stone-800/50 rounded-[2rem] p-8 border border-stone-100 dark:border-stone-800">
                      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-4">Current Status</p>
                      <div className={cn(
                        "inline-flex items-center gap-3 px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                        getStatusColor(selectedComplaint.status)
                      )}>
                        <span className="w-2.5 h-2.5 rounded-full bg-current animate-pulse" />
                        {selectedComplaint.status}
                      </div>
                    </div>
                    <div className="bg-stone-50 dark:bg-stone-800/50 rounded-[2rem] p-8 border border-stone-100 dark:border-stone-800">
                      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-4">Location Details</p>
                      <p className="text-sm font-bold text-stone-800 dark:text-white tracking-tight">{selectedComplaint.hostel} • Floor {selectedComplaint.floor} • Room {selectedComplaint.room}</p>
                    </div>
                  </div>

                  {/* Status History Timeline */}
                  <div className="space-y-8">
                    <h4 className="text-lg font-heading font-extrabold text-stone-900 dark:text-white tracking-tight flex items-center gap-3">
                      <History size={22} className="text-iim-blue dark:text-iim-yellow" />
                      Resolution Timeline
                    </h4>
                    <div className="relative pl-10 space-y-10 before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-1 before:bg-stone-100 dark:before:bg-stone-800">
                      {selectedComplaint.statusHistory?.map((history, idx) => (
                        <div key={idx} className="relative">
                          <div className="absolute -left-[33px] top-1.5 w-5 h-5 rounded-full bg-white dark:bg-stone-900 border-4 border-iim-blue dark:border-iim-yellow shadow-premium" />
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <p className="text-base font-bold text-stone-900 dark:text-white tracking-tight">{history.status}</p>
                            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">
                              {history.timestamp?.toDate ? history.timestamp.toDate().toLocaleString('en-IN') : new Date(history.timestamp).toLocaleString('en-IN')}
                            </p>
                          </div>
                          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 font-medium">Updated by {history.updatedBy}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Feedback Section */}
                  {selectedComplaint.status === 'Resolved' && (
                    <div className="pt-12 border-t border-stone-100 dark:border-stone-800">
                      {selectedComplaint.feedback ? (
                        <div className="bg-emerald-50/50 dark:bg-emerald-900/10 rounded-[2rem] p-10 border border-emerald-100 dark:border-emerald-900/30">
                          <div className="flex items-center justify-between mb-6">
                            <h4 className="text-lg font-heading font-extrabold text-emerald-900 dark:text-emerald-400 tracking-tight">Your Feedback</h4>
                            <div className="flex items-center gap-1.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star 
                                  key={s} 
                                  size={20} 
                                  className={cn(s <= selectedComplaint.feedback!.rating ? "fill-emerald-500 text-emerald-500" : "text-emerald-200 dark:text-emerald-900")} 
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-lg text-emerald-700 dark:text-emerald-300 italic font-medium leading-relaxed">"{selectedComplaint.feedback.comment}"</p>
                        </div>
                      ) : (
                        <form onSubmit={handleSubmitFeedback} className="space-y-10">
                          <div className="text-center space-y-3">
                            <h4 className="text-2xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">How was your experience?</h4>
                            <p className="text-stone-500 dark:text-stone-400 font-medium">Your feedback helps us improve campus services.</p>
                          </div>
                          
                          <div className="flex justify-center gap-6">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setRating(s)}
                                className="transition-all duration-300 hover:scale-125 active:scale-90"
                              >
                                <Star 
                                  size={48} 
                                  className={cn(
                                    "transition-all duration-500",
                                    s <= rating ? "fill-iim-yellow text-iim-yellow drop-shadow-xl" : "text-stone-200 dark:text-stone-800"
                                  )} 
                                />
                              </button>
                            ))}
                          </div>

                          <textarea
                            value={feedbackComment}
                            onChange={(e) => setFeedbackComment(e.target.value)}
                            placeholder="Tell us more about the resolution (optional)..."
                            rows={3}
                            className="premium-input resize-none"
                          />

                          <button
                            type="submit"
                            disabled={submittingFeedback || !rating}
                            className="premium-button-primary w-full bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                          >
                            <div className="flex items-center justify-center gap-4">
                              {submittingFeedback ? (
                                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                              ) : (
                                <>
                                  <Send size={20} />
                                  <span>Submit Feedback</span>
                                </>
                              )}
                            </div>
                          </button>
                        </form>
                      )}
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

const StatCard = ({ label, value, icon, color, iconColor }: { label: string; value: number; icon: React.ReactNode; color: string; iconColor?: string }) => (
  <div className={cn("premium-card p-10 flex items-center justify-between group", color)}>
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-3">{label}</p>
      <p className="text-5xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">{value}</p>
    </div>
    <div className={cn("w-20 h-20 rounded-[2rem] bg-white dark:bg-stone-800 border border-stone-100 dark:border-stone-700 flex items-center justify-center shadow-premium transition-all duration-500 group-hover:scale-110 group-hover:rotate-6", iconColor || "text-iim-blue dark:text-iim-yellow")}>
      {icon}
    </div>
  </div>
);

const ProfileItem = ({ label, value, className }: { label: string; value?: string; className?: string }) => (
  <div className={cn("space-y-2", className)}>
    <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">{label}</p>
    <p className="text-base font-bold text-stone-800 dark:text-stone-200 tracking-tight">{value || 'Not provided'}</p>
  </div>
);

const ProfileUpdateForm = ({ onComplete }: { onComplete: () => void }) => {
  const { user, updateProfile } = useAuth();
  const [hostel, setHostel] = useState(user?.hostel || '');
  const [floor, setFloor] = useState(user?.floor || '');
  const [room, setRoom] = useState(user?.room || '');
  const [dob, setDob] = useState(user?.dob || '');
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [address, setAddress] = useState(user?.address || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const loadingToast = toast.loading('Updating your profile...');
    try {
      await updateProfile({ hostel, floor, room, dob, bloodGroup, mobile, address });
      toast.success('Profile updated successfully!', { id: loadingToast });
      onComplete();
    } catch (error) {
      console.error(error);
      toast.error('Failed to update profile', { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-8 md:col-span-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-iim-blue dark:text-iim-yellow border-b border-stone-100 dark:border-stone-800 pb-4">Location Information</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 ml-2">Hostel</label>
              <select 
                value={hostel} 
                onChange={(e) => setHostel(e.target.value)}
                className="premium-input"
              >
                {["Yajur", "Atharva", "Admin Block"].map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 ml-2">Floor</label>
              <select 
                value={floor} 
                onChange={(e) => setFloor(e.target.value)}
                className="premium-input"
              >
                {["Ground", "1st", "2nd", "3rd", "4th"].map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 ml-2">Room</label>
              <input 
                type="text" 
                value={room} 
                onChange={(e) => setRoom(e.target.value)}
                className="premium-input"
              />
            </div>
          </div>
        </div>

        <div className="space-y-8 md:col-span-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-iim-blue dark:text-iim-yellow border-b border-stone-100 dark:border-stone-800 pb-4">Personal Information</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 ml-2">Date of Birth</label>
              <input 
                type="date" 
                value={dob} 
                onChange={(e) => setDob(e.target.value)}
                className="premium-input"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 ml-2">Blood Group</label>
              <select 
                value={bloodGroup} 
                onChange={(e) => setBloodGroup(e.target.value)}
                className="premium-input"
              >
                <option value="">Select Blood Group</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 ml-2">Mobile Number</label>
              <input 
                type="tel" 
                value={mobile} 
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile number"
                className="premium-input"
              />
            </div>
            <div className="md:col-span-2 space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 ml-2">Permanent Address</label>
              <textarea 
                value={address} 
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your full address"
                rows={3}
                className="premium-input resize-none"
              />
            </div>
          </div>
        </div>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="premium-button-primary w-full"
      >
        {loading ? "UPDATING PROFILE..." : "SAVE PROFILE CHANGES"}
      </button>
    </form>
  );
};

export default StudentDashboard;
