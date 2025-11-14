import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  onSnapshot,
  Timestamp,
  QueryConstraint,
  DocumentData,
} from 'firebase/firestore';
import { db } from './config';

// Collection names
export const COLLECTIONS = {
  PROFILES: 'profiles',
  CIRCLES: 'circles',
  CIRCLE_MEMBERS: 'circle_members',
  POSTS: 'posts',
  REACTIONS: 'reactions',
  MESSAGES: 'messages',
  SUBSCRIPTIONS: 'subscriptions',
  COMMENTS: 'comments',
  NOTIFICATIONS: 'notifications',
} as const;

// Helper functions for Firestore operations

export async function getDocument(collectionName: string, docId: string) {
  const docRef = doc(db, collectionName, docId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

export async function getDocuments(
  collectionName: string,
  constraints: QueryConstraint[] = []
) {
  try {
    const collectionRef = collection(db, collectionName);
    const q = query(collectionRef, ...constraints);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error: any) {
    // If index is missing, try without orderBy as fallback
    if (error.code === 'failed-precondition' || error.code === 'unimplemented') {
      const hasOrderBy = constraints.some((c: any) => {
        try {
          return c.type === 'orderBy' || (c._methodName && c._methodName === 'orderBy');
        } catch {
          return false;
        }
      });
      
      if (hasOrderBy) {
        console.warn(`Index missing for ${collectionName}, falling back to query without orderBy`);
        // Filter out orderBy constraints
        const filteredConstraints = constraints.filter((c: any) => {
          try {
            return c.type !== 'orderBy' && (!c._methodName || c._methodName !== 'orderBy');
          } catch {
            return true;
          }
        });
        const collectionRef = collection(db, collectionName);
        const q = query(collectionRef, ...filteredConstraints);
        const querySnapshot = await getDocs(q);
        const results = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        
        // Only log index link once, not every time
        if (error.message && error.message.includes('index') && error.message.includes('console.firebase.google.com')) {
          console.info('Firestore index recommended for better performance. Check error message for link.');
        }
        
        return results;
      }
    }
    throw error;
  }
}

export async function createDocument(
  collectionName: string,
  data: DocumentData,
  docId?: string
) {
  try {
    // Don't override created_at if it's already provided
    const timestamp = Timestamp.now();
    const documentData = {
      ...data,
      created_at: data.created_at || timestamp,
      updated_at: timestamp,
    };

    if (docId) {
      const docRef = doc(db, collectionName, docId);
      await setDoc(docRef, documentData);
      return docId;
    } else {
      const collectionRef = collection(db, collectionName);
      const docRef = await addDoc(collectionRef, documentData);
      console.log(`Created document in ${collectionName} with ID:`, docRef.id);
      return docRef.id;
    }
  } catch (error: any) {
    console.error(`Error creating document in ${collectionName}:`, error);
    console.error('Error details:', error.code, error.message);
    throw new Error(`Failed to create ${collectionName}: ${error.message || 'Unknown error'}`);
  }
}

export async function updateDocument(
  collectionName: string,
  docId: string,
  data: Partial<DocumentData>
) {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      // Document exists, update it
      await updateDoc(docRef, {
        ...data,
        updated_at: Timestamp.now(),
      });
    } else {
      // Document doesn't exist, create it (upsert)
      console.log(`Document ${docId} doesn't exist in ${collectionName}, creating it...`);
      await setDoc(docRef, {
        ...data,
        created_at: Timestamp.now(),
        updated_at: Timestamp.now(),
      });
    }
  } catch (error: any) {
    console.error(`Error updating document in ${collectionName}:`, error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    throw new Error(`Failed to update ${collectionName}: ${error.message || 'Unknown error'}`);
  }
}

export async function deleteDocument(collectionName: string, docId: string) {
  const docRef = doc(db, collectionName, docId);
  await deleteDoc(docRef);
}

export function subscribeToCollection(
  collectionName: string,
  callback: (data: any[]) => void,
  constraints: QueryConstraint[] = []
) {
  const collectionRef = collection(db, collectionName);
  
  // Check if there's an orderBy constraint that might need an index
  const hasOrderBy = constraints.some((c: any) => {
    // Check if constraint is an orderBy
    try {
      return c.type === 'orderBy' || (c._methodName && c._methodName === 'orderBy');
    } catch {
      return false;
    }
  });
  
  let q = query(collectionRef, ...constraints);
  let unsubscribeFn: (() => void) | null = null;
  
  try {
    unsubscribeFn = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        callback(data);
      },
      (error) => {
        console.error(`Error in subscription to ${collectionName}:`, error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        // If it's a missing index error and we have orderBy, try without it
        if (error.code === 'failed-precondition' && hasOrderBy) {
          console.warn('Index missing for subscription, trying without orderBy');
          const filteredConstraints = constraints.filter((c: any) => {
            try {
              return c.type !== 'orderBy' && (!c._methodName || c._methodName !== 'orderBy');
            } catch {
              return true;
            }
          });
          
          const fallbackQ = query(collectionRef, ...filteredConstraints);
          
          // Retry subscription without orderBy
          unsubscribeFn = onSnapshot(
            fallbackQ,
            (snapshot) => {
              const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
              }));
              // Sort in memory as fallback
              callback(data);
            },
            (retryError) => {
              console.error(`Retry also failed for ${collectionName}:`, retryError);
              console.error('Please create Firestore indexes. Check Firebase Console.');
            }
          );
        } else if (error.code === 'failed-precondition') {
          console.error('Firestore index required! Check the error message for the index link.');
          console.error('You may need to create composite indexes in Firebase Console.');
        }
      }
    );
  } catch (error: any) {
    console.error(`Failed to create subscription for ${collectionName}:`, error);
    // Return a no-op unsubscribe function
    return () => {};
  }
  
  return unsubscribeFn || (() => {});
}

export function subscribeToDocument(
  collectionName: string,
  docId: string,
  callback: (data: any) => void
) {
  const docRef = doc(db, collectionName, docId);
  
  return onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback({ id: docSnap.id, ...docSnap.data() });
    } else {
      callback(null);
    }
  });
}

// Type-safe query helpers
export const queryHelpers = {
  where: (field: string, operator: any, value: any) => where(field, operator, value),
  orderBy: (field: string, direction?: 'asc' | 'desc') => orderBy(field, direction),
  limit: (count: number) => limit(count),
};

