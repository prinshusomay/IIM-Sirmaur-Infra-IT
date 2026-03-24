import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  db, 
  doc, 
  getDoc, 
  setDoc,
  updateDoc,
  FirebaseUser,
  OperationType,
  handleFirestoreError 
} from './firebase';
import { User } from './types';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  authError: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Fallback loading timeout to prevent infinite loading screen
    const timeoutId = setTimeout(() => {
      if (loading) {
        console.warn('Auth state check timed out, forcing loading to false');
        setLoading(false);
      }
    }, 10000); // 10 seconds timeout

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      try {
        if (fbUser) {
          // Check domain
          if (!fbUser.email?.endsWith('@iimsirmaur.ac.in') && fbUser.email !== 'prinshusomay21@gmail.com') {
            setAuthError('Access denied. Please use your @iimsirmaur.ac.in email.');
            await signOut(auth);
            setUser(null);
          } else {
            // Fetch user profile from Firestore using email as the document ID
            try {
              const userEmail = fbUser.email!;
              const userDoc = await getDoc(doc(db, 'users', userEmail));
              
              if (userDoc.exists()) {
                const userData = userDoc.data() as User;
                // Ensure the uid in the user object matches the email if we're using email as ID
                setUser({ ...userData, uid: userEmail });
                setAuthError(null);
              } else if (userEmail === 'prinshusomay21@gmail.com') {
                // Special case: Primary admin logging in for the first time
                const adminData: User = {
                  uid: userEmail,
                  name: fbUser.displayName || 'Admin',
                  email: userEmail,
                  role: 'admin',
                };
                await setDoc(doc(db, 'users', userEmail), adminData);
                setUser(adminData);
                setAuthError(null);
              } else {
                // User not found in database
                setAuthError('Your account is not registered in the system. Please contact the administrator.');
                await signOut(auth);
                setUser(null);
              }
            } catch (error: any) {
              console.error('Error fetching user profile:', error);
              const errorMessage = error instanceof Error ? error.message : String(error);
              
              if (errorMessage.includes('offline') || errorMessage.includes('permission-denied')) {
                setAuthError('Unable to connect to the campus database. Please check your internet connection or try again later.');
              } else {
                setAuthError(`An error occurred while fetching your profile: ${errorMessage}`);
              }
              
              setUser(null);
              // Don't throw here to avoid crashing the whole app, just set the error state
              // handleFirestoreError(error, OperationType.GET, `users/${fbUser.email}`);
            }
          }
        } else {
          setUser(null);
        }
      } catch (error: any) {
        console.error('Auth state change error:', error);
        setAuthError('An unexpected error occurred during authentication check.');
      } finally {
        setLoading(false);
        clearTimeout(timeoutId);
      }
    });

    return () => {
      unsubscribe();
      clearTimeout(timeoutId);
    };
  }, []);

  const login = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        setAuthError('Login popup was closed. Please try again.');
      } else {
        setAuthError('An error occurred during login. Please try again.');
      }
    }
  };

  const logout = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!firebaseUser || !user) return;
    const userEmail = user.email;
    try {
      const userRef = doc(db, 'users', userEmail);
      await updateDoc(userRef, data);
      setUser({ ...user, ...data });
    } catch (error) {
      console.error('Update profile error:', error);
      handleFirestoreError(error, OperationType.UPDATE, `users/${userEmail}`);
    }
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, loading, authError, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
