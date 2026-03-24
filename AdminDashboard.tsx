import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { db, handleFirestoreError, OperationType, collection, query, onSnapshot, updateDoc, doc, orderBy, getDocs, where, serverTimestamp, setDoc } from '../firebase';
import { Complaint, User, ComplaintStatus } from '../types';
import { seedDatabase } from '../utils/seed';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { 
  User as UserIcon,
  Filter, 
  Search, 
  UserPlus, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Database, 
  ChevronDown,
  Building2,
  Layers,
  Home,
  Wrench,
  MoreVertical,
  ArrowRight,
  TrendingUp,
  BarChart2,
  PieChart as PieChartIcon,
  Star,
  X,
  History
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { emailService } from '../services/emailService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [staff, setStaff] = useState<User[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'complaints' | 'students' | 'staff' | 'analytics'>('complaints');
  const [seeding, setSeeding] = useState(false);
  const [showSeedConfirm, setShowSeedConfirm] = useState(false);
  const [seedStatus, setSeedStatus] = useState<{ success?: boolean; message?: string; title?: string } | null>(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'student' as 'student' | 'staff',
    staffCategory: '',
    regNo: '',
    mobile: ''
  });
  const [addingUser, setAddingUser] = useState(false);
  const [addUserError, setAddUserError] = useState<string | null>(null);

  // Filters
  const [filterHostel, setFilterHostel] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterCategory, setFilterCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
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

    // Fetch staff
    const unsubscribeStaff = onSnapshot(
      query(collection(db, 'users'), where('role', '==', 'staff')),
      (snapshot) => {
        const staffData = snapshot.docs.map(doc => ({
          uid: doc.id,
          ...doc.data()
        })) as User[];
        setStaff(staffData);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'users')
    );

    // Fetch students
    const unsubscribeStudents = onSnapshot(
      query(collection(db, 'users'), where('role', '==', 'student')),
      (snapshot) => {
        const studentsData = snapshot.docs.map(doc => ({
          uid: doc.id,
          ...doc.data()
        })) as User[];
        setStudents(studentsData);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'users')
    );

    return () => {
      unsubscribe();
      unsubscribeStaff();
      unsubscribeStudents();
    };
  }, []);

  const handleAssign = async (complaintId: string, staffUid: string, staffName: string) => {
    const loadingToast = toast.loading('Assigning staff...');
    try {
      const complaint = complaints.find(c => c.id === complaintId);
      if (!complaint) return;

      const historyEntry = {
        status: 'In Progress' as ComplaintStatus,
        timestamp: new Date(),
        updatedBy: `Admin (${user?.name || 'Admin'})`
      };

      await updateDoc(doc(db, 'complaints', complaintId), {
        assignedTo: staffUid,
        assignedStaffName: staffName,
        status: 'In Progress',
        statusHistory: [...(complaint.statusHistory || []), historyEntry]
      });

      // Notify staff via mock email service
      const staffMember = staff.find(s => s.uid === staffUid);
      if (complaint && staffMember) {
        await emailService.notifyTaskAssigned({ ...complaint, assignedTo: staffUid, assignedStaffName: staffName, status: 'In Progress' }, staffMember);
      }

      toast.success('Complaint assigned successfully!', {
        id: loadingToast,
        description: `Assigned to ${staffName}.`,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'complaints');
      toast.error('Failed to assign staff', { id: loadingToast });
    }
  };

  const handleStatusUpdate = async (complaintId: string, status: ComplaintStatus) => {
    const loadingToast = toast.loading(`Updating status to ${status}...`);
    try {
      const complaint = complaints.find(c => c.id === complaintId);
      if (!complaint) return;

      const historyEntry = {
        status,
        timestamp: new Date(),
        updatedBy: `Admin (${user?.name || 'Admin'})`
      };

      const updateData: any = { 
        status,
        statusHistory: [...(complaint.statusHistory || []), historyEntry]
      };
      if (status === 'Resolved') {
        updateData.resolvedAt = serverTimestamp();
      }
      await updateDoc(doc(db, 'complaints', complaintId), updateData);

      // Notify student via mock email service
      if (complaint) {
        const mockStudent: User = {
          uid: complaint.userId,
          name: complaint.name,
          email: `${complaint.userId}@iimsirmaur.ac.in`, // Mock email
          role: 'student'
        };

        if (status === 'Resolved') {
          await emailService.notifyComplaintResolved({ ...complaint, status }, mockStudent);
        } else {
          await emailService.notifyStatusUpdate({ ...complaint, status }, mockStudent);
        }
      }

      toast.success(`Complaint status updated to ${status}!`, { id: loadingToast });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'complaints');
      toast.error('Failed to update status', { id: loadingToast });
    }
  };

  const handleSeed = async () => {
    setShowSeedConfirm(false);
    setSeeding(true);
    setSeedStatus(null);
    const loadingToast = toast.loading('Seeding database with sample data...');
    try {
      await seedDatabase();
      toast.success('Database seeded successfully!', {
        id: loadingToast,
        description: 'Initial users and sample data have been added.',
      });
      setSeedStatus({ 
        success: true, 
        title: "Seeding Complete",
        message: `Database seeded successfully! Initial users have been added.` 
      });
    } catch (error: any) {
      console.error(error);
      toast.error('Failed to seed database', { id: loadingToast });
      setSeedStatus({ 
        success: false, 
        title: "Seeding Failed",
        message: "Failed to seed database. " + error.message 
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email) return;

    if (!newUser.email.endsWith('@iimsirmaur.ac.in') && newUser.email !== 'prinshusomay21@gmail.com') {
      setAddUserError('Email must be a valid @iimsirmaur.ac.in address.');
      return;
    }

    setAddUserError(null);
    setAddingUser(true);
    const loadingToast = toast.loading('Adding user...');
    try {
      const userEmail = newUser.email;
      
      const userData: any = {
        uid: userEmail,
        name: newUser.name,
        email: userEmail,
        role: newUser.role,
        createdAt: serverTimestamp()
      };

      if (newUser.role === 'student') {
        userData.regNo = newUser.regNo;
      } else {
        userData.staffCategory = newUser.staffCategory;
      }

      if (newUser.mobile) {
        userData.mobile = newUser.mobile;
      }

      await setDoc(doc(db, 'users', userEmail), userData);
      
      toast.success(`${newUser.role.charAt(0).toUpperCase() + newUser.role.slice(1)} added successfully!`, { id: loadingToast });

      setShowAddUserModal(false);
      setNewUser({
        name: '',
        email: '',
        role: 'student',
        staffCategory: '',
        regNo: '',
        mobile: ''
      });
      setSeedStatus({ 
        success: true, 
        title: "User Added",
        message: `${newUser.role.charAt(0).toUpperCase() + newUser.role.slice(1)} added successfully!` 
      });
    } catch (error: any) {
      console.error(error);
      handleFirestoreError(error, OperationType.CREATE, 'users');
      toast.error('Failed to add user', { id: loadingToast });
    } finally {
      setAddingUser(false);
    }
  };

  const filteredComplaints = complaints.filter(c => {
    const hostelMatch = filterHostel === 'All' || c.hostel === filterHostel;
    const statusMatch = filterStatus === 'All' || c.status === filterStatus;
    const categoryMatch = filterCategory === 'All' || c.category === filterCategory;
    const searchMatch = !searchQuery || 
      c.complaintId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.regNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    return hostelMatch && statusMatch && categoryMatch && searchMatch;
  });

  const getCategoryData = () => {
    const categories = ['Electrical', 'Plumbing', 'Infrastructure', 'IT/Network', 'Other'];
    return categories.map(cat => ({
      name: cat,
      value: complaints.filter(c => c.category === cat).length
    }));
  };

  const getStatusData = () => {
    const statuses = ['Pending', 'In Progress', 'Resolved'];
    return statuses.map(status => ({
      name: status,
      value: complaints.filter(c => c.status === status).length
    }));
  };

  const getTrendData = () => {
    // Group by day for the last 7 days
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return days.map(day => ({
      date: day,
      count: complaints.filter(c => {
        const createdAt = c.createdAt?.toDate();
        return createdAt && createdAt.toISOString().split('T')[0] === day;
      }).length
    }));
  };

  const COLORS = ['#1a5b96', '#febb02', '#134778', '#64748b', '#94a3b8'];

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
          <div className="absolute inset-0 bg-gradient-to-r from-iim-dark-blue/90 via-iim-dark-blue/60 to-transparent backdrop-blur-[1px]" />
        </div>
        <div className="relative h-full max-w-7xl mx-auto px-6 lg:px-8 flex flex-col justify-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 bg-iim-yellow/20 backdrop-blur-md border border-iim-yellow/30 text-iim-yellow px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em]">
              <Database size={12} className="fill-iim-yellow" />
              Admin Control Center
            </div>
            <h2 className="text-5xl md:text-7xl font-heading font-extrabold text-white tracking-tight leading-[1.1]">
              System <br />
              <span className="text-iim-yellow">Overview</span>
            </h2>
            <p className="text-blue-50/70 max-w-xl text-lg font-medium leading-relaxed">
              Monitor campus infrastructure, manage staff assignments, and ensure excellence in facility management.
            </p>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-stone-50 dark:from-stone-950 to-transparent" />
      </div>

      {/* Header Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-iim-blue rounded-3xl flex items-center justify-center text-iim-yellow shadow-2xl shadow-iim-blue/30 rotate-3">
            <Layers size={32} />
          </div>
          <div>
            <h3 className="text-3xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">Management</h3>
            <p className="text-stone-500 dark:text-stone-400 text-sm font-semibold mt-1 uppercase tracking-widest">
              Real-time System Monitoring
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowAddUserModal(true)}
            className="premium-button-primary group"
          >
            <div className="flex items-center gap-3">
              <UserPlus size={18} className="group-hover:scale-110 transition-transform" />
              <span>Add User</span>
            </div>
          </button>
          <button
            onClick={() => setShowSeedConfirm(true)}
            disabled={seeding}
            className="premium-button-secondary group"
          >
            <div className="flex items-center gap-3">
              <Database size={18} className={cn("transition-transform duration-500", seeding ? "animate-spin" : "group-hover:rotate-12")} />
              <span>{seeding ? "Seeding..." : "Seed Database"}</span>
            </div>
          </button>
        </div>
      </div>

      {/* Add User Modal */}
      <AnimatePresence>
        {showAddUserModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddUserModal(false)}
              className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl p-10 border-t-8 border-iim-blue"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-iim-blue/10 rounded-2xl flex items-center justify-center text-iim-blue">
                    <UserPlus size={24} />
                  </div>
                  <h3 className="text-2xl font-heading font-extrabold text-stone-900">Add New User</h3>
                </div>
                <button onClick={() => setShowAddUserModal(false)} className="p-2 hover:bg-stone-100 rounded-full transition-all">
                  <X size={24} className="text-stone-400" />
                </button>
              </div>

              {addUserError && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-red-600 text-sm">
                  <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                  <p className="font-bold">{addUserError}</p>
                </div>
              )}

              <form onSubmit={handleAddUser} className="space-y-6">
                <div className="grid grid-cols-2 gap-4 p-1 bg-stone-50 rounded-2xl border border-stone-100">
                  <button
                    type="button"
                    onClick={() => setNewUser({ ...newUser, role: 'student' })}
                    className={cn(
                      "py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                      newUser.role === 'student' ? "bg-white text-iim-blue shadow-sm" : "text-stone-400 hover:text-stone-600"
                    )}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewUser({ ...newUser, role: 'staff' })}
                    className={cn(
                      "py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                      newUser.role === 'staff' ? "bg-white text-iim-blue shadow-sm" : "text-stone-400 hover:text-stone-600"
                    )}
                  >
                    Staff
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400 ml-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      placeholder="e.g. Rahul Sharma"
                      className="premium-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400 ml-1">Official Email</label>
                    <input
                      type="email"
                      required
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="name@iimsirmaur.ac.in"
                      className="premium-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400 ml-1">Mobile (Optional)</label>
                    <input
                      type="tel"
                      value={newUser.mobile}
                      onChange={(e) => setNewUser({ ...newUser, mobile: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                      className="premium-input"
                    />
                  </div>

                  {newUser.role === 'student' ? (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400 ml-1">Registration Number</label>
                      <input
                        type="text"
                        required
                        value={newUser.regNo}
                        onChange={(e) => setNewUser({ ...newUser, regNo: e.target.value })}
                        placeholder="e.g. 2024MBA001"
                        className="premium-input"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400 ml-1">Staff Category</label>
                      <select
                        required
                        value={newUser.staffCategory}
                        onChange={(e) => setNewUser({ ...newUser, staffCategory: e.target.value })}
                        className="premium-input"
                      >
                        <option value="">Select Category</option>
                        <option value="Electrician">Electrician</option>
                        <option value="Plumber">Plumber</option>
                        <option value="IT Support">IT Support</option>
                        <option value="Infrastructure">Infrastructure</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={addingUser}
                  className="w-full py-5 bg-iim-blue text-white rounded-2xl font-heading font-bold text-xs uppercase tracking-widest hover:bg-iim-dark-blue transition-all shadow-xl shadow-iim-blue/20 border-b-4 border-iim-dark-blue disabled:opacity-50"
                >
                  {addingUser ? "Adding User..." : "Add User to System"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Seed Confirmation Modal */}
      <AnimatePresence>
        {showSeedConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSeedConfirm(false)}
              className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-10 text-center border-t-8 border-iim-yellow"
            >
              <div className="w-20 h-20 bg-iim-blue/10 rounded-3xl flex items-center justify-center mx-auto mb-8 text-iim-blue border border-iim-blue/20">
                <Database size={40} />
              </div>
              <h3 className="text-2xl font-heading font-extrabold text-stone-900 mb-3">Seed Database?</h3>
              <p className="text-stone-500 mb-10 text-sm font-medium leading-relaxed">This will populate the database with initial student and staff records. Existing records will be skipped.</p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowSeedConfirm(false)}
                  className="flex-1 px-6 py-4 bg-stone-50 text-stone-600 rounded-2xl font-heading font-bold text-xs uppercase tracking-widest hover:bg-stone-100 transition-all border border-stone-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSeed}
                  className="flex-1 px-6 py-4 bg-iim-blue text-white rounded-2xl font-heading font-bold text-xs uppercase tracking-widest hover:bg-iim-dark-blue transition-all shadow-xl shadow-iim-blue/20 border-b-4 border-iim-dark-blue"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Seed Status Modal */}
      <AnimatePresence>
        {seedStatus && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSeedStatus(null)}
              className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-10 text-center border-t-8 border-iim-yellow"
            >
              <div className={cn(
                "w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 border shadow-sm",
                seedStatus.success ? "bg-emerald-50 text-emerald-500 border-emerald-100" : "bg-red-50 text-red-500 border-red-100"
              )}>
                {seedStatus.success ? <CheckCircle2 size={40} /> : <AlertCircle size={40} />}
              </div>
              <h3 className="text-2xl font-heading font-extrabold text-stone-900 mb-3">
                {seedStatus.title || (seedStatus.success ? "Success" : "Error")}
              </h3>
              <p className="text-stone-500 mb-10 text-sm font-medium leading-relaxed whitespace-pre-wrap">{seedStatus.message}</p>
              <button
                onClick={() => setSeedStatus(null)}
                className="w-full px-6 py-5 bg-iim-blue text-white rounded-2xl font-heading font-bold text-xs uppercase tracking-widest hover:bg-iim-dark-blue transition-all shadow-xl shadow-iim-blue/20 border-b-4 border-iim-dark-blue"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
        <StatCard label="Total Issues" value={complaints.length} color="bg-white dark:bg-stone-900" icon={<Layers size={24} />} />
        <StatCard label="Students" value={students.length} color="bg-stone-50/50 dark:bg-stone-900/30" icon={<UserIcon size={24} />} />
        <StatCard label="Staff Members" value={staff.length} color="bg-stone-50/50 dark:bg-stone-900/30" icon={<Wrench size={24} />} />
        <StatCard label="Resolved" value={complaints.filter(c => c.status === 'Resolved').length} color="bg-emerald-50/50 dark:bg-emerald-900/10" icon={<CheckCircle2 size={24} />} iconColor="text-emerald-500" />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-stone-100 dark:border-stone-800 mb-12">
        {[
          { id: 'complaints', label: 'Complaints', icon: Layers },
          { id: 'students', label: 'Students', icon: UserIcon },
          { id: 'staff', label: 'Staff', icon: Wrench },
          { id: 'analytics', label: 'Analytics', icon: BarChart2 },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "px-8 py-6 text-[10px] font-bold uppercase tracking-[0.3em] transition-all relative flex items-center gap-3",
              activeTab === tab.id ? "text-iim-blue dark:text-iim-yellow" : "text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
            )}
          >
            <tab.icon size={16} />
            {tab.label}
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTab" 
                className="absolute bottom-0 left-0 right-0 h-1 bg-iim-blue dark:bg-iim-yellow rounded-t-full" 
              />
            )}
          </button>
        ))}
      </div>

      {activeTab === 'complaints' && (
        <>
          {/* Filters */}
          <div className="premium-card p-10 flex flex-wrap items-center gap-10 mb-12">
            <div className="flex items-center gap-4 text-iim-blue dark:text-iim-yellow">
              <div className="w-10 h-10 rounded-2xl bg-iim-blue/10 dark:bg-iim-yellow/10 flex items-center justify-center">
                <Filter size={20} />
              </div>
              <span className="text-[10px] font-heading font-bold uppercase tracking-[0.3em]">Refine View</span>
            </div>
            
            <div className="flex-1 flex flex-wrap items-center gap-8">
              <div className="relative flex-1 min-w-[280px]">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                <input
                  type="text"
                  placeholder="Search by ID, name, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="premium-input pl-12"
                />
              </div>
              <FilterSelect 
                label="Hostel" 
                value={filterHostel} 
                options={['All', 'Yajur', 'Atharva', 'Admin Block']} 
                onChange={setFilterHostel} 
              />
              <FilterSelect 
                label="Status" 
                value={filterStatus} 
                options={['All', 'Pending', 'In Progress', 'Resolved']} 
                onChange={setFilterStatus} 
              />
              <FilterSelect 
                label="Category" 
                value={filterCategory} 
                options={['All', 'Electrical', 'Plumbing', 'Infrastructure', 'IT/Network', 'Other']} 
                onChange={setFilterCategory} 
              />
            </div>
          </div>

          {/* Complaints Table */}
          <div className="premium-card overflow-hidden">
            <div className="px-10 py-8 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-stone-50/30 dark:bg-stone-900/30">
              <h3 className="font-heading font-extrabold text-stone-900 dark:text-white text-lg tracking-tight flex items-center gap-3">
                <Layers size={22} className="text-iim-blue dark:text-iim-yellow" />
                Complaint Registry
              </h3>
              <div className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em]">
                {filteredComplaints.length} Records Found
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50/50 dark:bg-stone-900/50 border-b border-stone-100 dark:border-stone-800">
                    <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">ID & Category</th>
                    <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Location</th>
                    <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Student</th>
                    <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Status</th>
                    <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Assignment</th>
                    <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {filteredComplaints.map((c, idx) => (
                    <motion.tr 
                      key={c.id} 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="hover:bg-stone-50/50 dark:hover:bg-stone-800/30 transition-all group cursor-pointer" 
                      onClick={() => setSelectedComplaint(c)}
                    >
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 rounded-2xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-iim-blue dark:text-iim-yellow font-bold text-[10px] border border-stone-200 dark:border-stone-700 shadow-sm group-hover:scale-110 transition-transform">
                            {c.complaintId}
                          </div>
                          <div>
                            <p className="text-sm font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">{c.category}</p>
                            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest truncate max-w-[180px] mt-1">{c.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-3 text-stone-600 dark:text-stone-400">
                          <Home size={16} className="text-iim-blue dark:text-iim-yellow opacity-60" />
                          <span className="text-sm font-bold tracking-tight">{c.hostel} • {c.room}</span>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-iim-blue/10 dark:bg-iim-yellow/10 flex items-center justify-center text-iim-blue dark:text-iim-yellow border border-iim-blue/20 dark:border-iim-yellow/20">
                            <UserIcon size={16} />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-stone-800 dark:text-stone-200 tracking-tight">{c.name}</span>
                            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{c.regNo}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-10 py-8">
                        {c.assignedTo ? (
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-900/30">
                              <Wrench size={16} />
                            </div>
                            <span className="text-sm font-bold text-stone-700 dark:text-stone-300 tracking-tight">{c.assignedStaffName}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3 text-stone-300 dark:text-stone-700">
                            <UserPlus size={16} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Unassigned</span>
                          </div>
                        )}
                      </td>
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                          <select
                            onChange={(e) => {
                              const s = staff.find(st => st.uid === e.target.value);
                              if (s) handleAssign(c.id, s.uid, s.name);
                            }}
                            className="premium-input py-2 text-[10px] font-bold uppercase tracking-widest cursor-pointer"
                            value={c.assignedTo || ''}
                          >
                            <option value="">Assign Staff</option>
                            {staff.map(s => (
                              <option key={s.uid} value={s.uid}>{s.name} ({s.staffCategory})</option>
                            ))}
                          </select>
                          
                          {c.status !== 'Resolved' && (
                            <button
                              onClick={() => handleStatusUpdate(c.id, 'Resolved')}
                              className="p-3 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all border border-transparent hover:border-emerald-100 dark:hover:border-emerald-900/30"
                              title="Mark Resolved"
                            >
                              <CheckCircle2 size={20} />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
              {filteredComplaints.length === 0 && (
                <div className="p-32 text-center">
                  <div className="w-24 h-24 bg-stone-50 dark:bg-stone-900 rounded-full flex items-center justify-center mx-auto mb-8 text-stone-200 dark:text-stone-800">
                    <Search size={48} />
                  </div>
                  <h4 className="text-xl font-heading font-bold text-stone-900 dark:text-white mb-3">No Records Found</h4>
                  <p className="text-stone-500 dark:text-stone-400 max-w-xs mx-auto text-sm font-medium leading-relaxed">Adjust your filters or search query to find what you're looking for.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'students' && (
        <div className="premium-card overflow-hidden">
          <div className="px-10 py-8 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-stone-50/30 dark:bg-stone-900/30">
            <h3 className="font-heading font-extrabold text-stone-900 dark:text-white text-lg tracking-tight flex items-center gap-3">
              <UserIcon size={22} className="text-iim-blue dark:text-iim-yellow" />
              Student Directory
            </h3>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
              <input
                type="text"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="premium-input pl-12 py-2.5"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50/50 dark:bg-stone-900/50 border-b border-stone-100 dark:border-stone-800">
                  <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Student Info</th>
                  <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Contact</th>
                  <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Location</th>
                  <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {students
                  .filter(s => 
                    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    s.regNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    s.email.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((s, idx) => (
                    <motion.tr 
                      key={s.uid} 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="hover:bg-stone-50/50 dark:hover:bg-stone-800/30 transition-all group"
                    >
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 rounded-2xl bg-iim-blue/5 dark:bg-iim-yellow/5 flex items-center justify-center text-iim-blue dark:text-iim-yellow border border-iim-blue/10 dark:border-iim-yellow/10 font-bold text-sm shadow-sm group-hover:scale-110 transition-transform">
                            {s.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">{s.name}</p>
                            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest mt-1">{s.regNo || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-stone-700 dark:text-stone-300 tracking-tight">{s.email}</p>
                          <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">{s.mobile || 'No mobile'}</p>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <div className="flex items-center gap-3 text-stone-600 dark:text-stone-400">
                          <Home size={16} className="text-iim-blue dark:text-iim-yellow opacity-60" />
                          <span className="text-sm font-bold tracking-tight">
                            {s.hostel ? `${s.hostel} • Room ${s.room}` : 'Not assigned'}
                          </span>
                        </div>
                      </td>
                      <td className="px-10 py-8">
                        <div className={cn(
                          "inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full text-[10px] font-bold border uppercase tracking-widest",
                          s.hostel ? "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/10 dark:text-emerald-400 dark:border-emerald-900/30" : "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/10 dark:text-amber-400 dark:border-amber-900/30"
                        )}>
                          <span className={cn("w-2 h-2 rounded-full", s.hostel ? "bg-emerald-500" : "bg-amber-500")} />
                          {s.hostel ? 'Active' : 'Pending Setup'}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'staff' && (
        <div className="premium-card overflow-hidden">
          <div className="px-10 py-8 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between bg-stone-50/30 dark:bg-stone-900/30">
            <h3 className="font-heading font-extrabold text-stone-900 dark:text-white text-lg tracking-tight flex items-center gap-3">
              <Wrench size={22} className="text-iim-blue dark:text-iim-yellow" />
              Staff Directory
            </h3>
            <div className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em]">
              {staff.length} Active Personnel
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50/50 dark:bg-stone-900/50 border-b border-stone-100 dark:border-stone-800">
                  <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Staff Member</th>
                  <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Specialization</th>
                  <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Contact</th>
                  <th className="px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Workload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {staff.map((s, idx) => (
                  <motion.tr 
                    key={s.uid} 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="hover:bg-stone-50/50 dark:hover:bg-stone-800/30 transition-all group"
                  >
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-900/10 flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30 font-bold text-sm shadow-sm group-hover:scale-110 transition-transform">
                          <Wrench size={20} />
                        </div>
                        <span className="text-sm font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/10 px-4 py-1.5 rounded-xl border border-amber-100 dark:border-amber-900/30 uppercase tracking-widest">
                        {s.staffCategory}
                      </span>
                    </td>
                    <td className="px-10 py-8">
                      <span className="text-sm text-stone-500 dark:text-stone-400 font-medium">{s.email}</span>
                    </td>
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 h-2 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden max-w-[100px]">
                          <div 
                            className="h-full bg-iim-blue dark:bg-iim-yellow rounded-full" 
                            style={{ width: `${Math.min(100, (complaints.filter(c => c.assignedTo === s.uid && c.status !== 'Resolved').length / 5) * 100)}%` }}
                          />
                        </div>
                        <span className="text-sm font-extrabold text-stone-900 dark:text-white tracking-tight">
                          {complaints.filter(c => c.assignedTo === s.uid && c.status !== 'Resolved').length} Active
                        </span>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Category Distribution */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="premium-card p-10"
          >
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="font-heading font-extrabold text-stone-900 dark:text-white text-lg tracking-tight">Category Distribution</h3>
                <p className="text-xs text-stone-400 font-medium mt-1 uppercase tracking-widest">Complaints by type</p>
              </div>
              <div className="p-3 bg-stone-50 dark:bg-stone-900/50 rounded-2xl border border-stone-100 dark:border-stone-800">
                <BarChart2 size={20} className="text-iim-blue dark:text-iim-yellow" />
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getCategoryData()}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                      padding: '12px 16px'
                    }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                    {getCategoryData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Status Breakdown */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="premium-card p-10"
          >
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="font-heading font-extrabold text-stone-900 dark:text-white text-lg tracking-tight">Status Breakdown</h3>
                <p className="text-xs text-stone-400 font-medium mt-1 uppercase tracking-widest">Current resolution progress</p>
              </div>
              <div className="p-3 bg-stone-50 dark:bg-stone-900/50 rounded-2xl border border-stone-100 dark:border-stone-800">
                <PieChartIcon size={20} className="text-iim-blue dark:text-iim-yellow" />
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={getStatusData()}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {getStatusData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                      padding: '12px 16px'
                    }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    formatter={(value) => <span className="text-[10px] font-bold uppercase tracking-widest text-stone-500 ml-2">{value}</span>}
                    iconType="circle"
                    iconSize={8}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Trend Analysis */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="premium-card p-10 lg:col-span-2"
          >
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="font-heading font-extrabold text-stone-900 dark:text-white text-lg tracking-tight">7-Day Complaint Trend</h3>
                <p className="text-xs text-stone-400 font-medium mt-1 uppercase tracking-widest">Daily volume analysis</p>
              </div>
              <div className="p-3 bg-stone-50 dark:bg-stone-900/50 rounded-2xl border border-stone-100 dark:border-stone-800">
                <TrendingUp size={20} className="text-iim-blue dark:text-iim-yellow" />
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={getTrendData()}>
                  <defs>
                    <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                      padding: '12px 16px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#1e3a8a" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorTrend)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      )}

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
                      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-4">Student Details</p>
                      <p className="text-lg font-bold text-stone-800 dark:text-white tracking-tight">{selectedComplaint.name}</p>
                      <p className="text-xs font-bold text-iim-blue dark:text-iim-yellow uppercase tracking-widest mt-1">{selectedComplaint.regNo} • {selectedComplaint.mobile}</p>
                    </div>
                    <div className="bg-stone-50 dark:bg-stone-800/50 rounded-[2rem] p-8 border border-stone-100 dark:border-stone-800">
                      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-4">Location</p>
                      <p className="text-lg font-bold text-stone-800 dark:text-white tracking-tight">{selectedComplaint.hostel}</p>
                      <p className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-widest mt-1">Floor {selectedComplaint.floor} • Room {selectedComplaint.room}</p>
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
                  {selectedComplaint.feedback && (
                    <div className="pt-12 border-t border-stone-100 dark:border-stone-800">
                      <div className="bg-emerald-50/50 dark:bg-emerald-900/10 rounded-[2rem] p-10 border border-emerald-100 dark:border-emerald-900/30">
                        <div className="flex items-center justify-between mb-6">
                          <h4 className="text-lg font-heading font-extrabold text-emerald-900 dark:text-emerald-400 tracking-tight">Student Feedback</h4>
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
                        <p className="text-[10px] text-emerald-600/60 dark:text-emerald-400/60 font-bold uppercase tracking-[0.2em] mt-6">
                          Submitted on {selectedComplaint.feedback.createdAt?.toDate().toLocaleDateString('en-IN')}
                        </p>
                      </div>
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

const StatCard = ({ label, value, color, icon, iconColor }: { label: string; value: number; color: string; icon?: React.ReactNode; iconColor?: string }) => (
  <div className={cn("premium-card p-10 flex items-center justify-between group", color)}>
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400 mb-3">{label}</p>
      <p className="text-5xl font-heading font-extrabold text-stone-900 dark:text-white tracking-tight">{value}</p>
    </div>
    {icon && (
      <div className={cn("w-20 h-20 rounded-[2rem] bg-white dark:bg-stone-800 border border-stone-100 dark:border-stone-700 flex items-center justify-center shadow-premium transition-all duration-500 group-hover:scale-110 group-hover:rotate-6", iconColor || "text-iim-blue dark:text-iim-yellow")}>
        {icon}
      </div>
    )}
  </div>
);

const FilterSelect = ({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) => (
  <div className="flex items-center gap-4">
    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-[0.2em]">{label}:</span>
    <select 
      value={value} 
      onChange={(e) => onChange(e.target.value)}
      className="premium-input py-2.5 text-[10px] font-bold uppercase tracking-widest cursor-pointer min-w-[140px]"
    >
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

const StatusBadge = ({ status }: { status: ComplaintStatus }) => {
  const styles = {
    'Pending': 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/10 dark:text-amber-400 dark:border-amber-900/30',
    'In Progress': 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/10 dark:text-blue-400 dark:border-blue-900/30',
    'Resolved': 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/10 dark:text-emerald-400 dark:border-emerald-900/30'
  };
  return (
    <div className={cn("inline-flex items-center gap-3 px-4 py-1.5 rounded-full text-[10px] font-bold border uppercase tracking-widest", styles[status])}>
      <span className={cn("w-2 h-2 rounded-full bg-current animate-pulse")} />
      {status}
    </div>
  );
};

export default AdminDashboard;
