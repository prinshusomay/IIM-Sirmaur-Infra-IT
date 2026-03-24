import { db, doc, setDoc, serverTimestamp, auth } from '../firebase';

export const seedDatabase = async () => {
  const currentUser = auth.currentUser;
  console.log('Seed attempt by user:', currentUser?.email, 'UID:', currentUser?.uid);
  
  if (!currentUser) {
    console.log('No user logged in, skipping seed');
    return;
  }
  
  const users = [
    {
      uid: 'admin-uid', // In real use, this would be the actual UID from Firebase Auth
      name: 'Admin User',
      email: 'prinshusomay21@gmail.com',
      role: 'admin',
      createdAt: serverTimestamp()
    },
    {
      uid: 'staff-electrician-uid',
      name: 'John Electrician',
      email: 'electrician@iimsirmaur.ac.in',
      role: 'staff',
      createdAt: serverTimestamp()
    },
    {
      uid: 'staff-plumber-uid',
      name: 'Mike Plumber',
      email: 'plumber@iimsirmaur.ac.in',
      role: 'staff',
      createdAt: serverTimestamp()
    },
    {
      uid: 'student-test-uid',
      name: 'Test Student',
      email: 'test.student@iimsirmaur.ac.in',
      role: 'student',
      createdAt: serverTimestamp()
    }
  ];

  try {
    for (const user of users) {
      console.log('Seeding user:', user.email);
      await setDoc(doc(db, 'users', user.email), { ...user, uid: user.email });
    }
    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
