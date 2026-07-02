import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  onSnapshot, 
  updateDoc,
  query,
  orderBy
} from "firebase/firestore";

// Type definitions matching the app schema
export interface Lesson {
  week: number;
  title: string;
  desc: string;
  duration: string;
  completed: boolean;
  topic: string;
  keyConcepts: string[];
  practices: string[];
  hasQuiz: boolean;
}

export interface Inquiry {
  id: string;
  topic: string;
  message: string;
  date: string;
  status: "pending" | "replied";
  reply?: string;
  createdAt?: string;
}

export interface StudentProfile {
  name: string;
  email: string;
  studentId: string;
  avatarUrl: string;
  goal: string;
  completedWeeks?: number[];
  unlockedBadges?: string[];
  createdAt?: string;
  updatedAt?: string;
}

// Config from firebase-applet-config.json and user's verified credentials
const firebaseConfig = {
  apiKey: "AIzaSyCPVM3J8Mth4KWSSXPEiNJFCGXdUC0Rfy8",
  authDomain: "attapon-nbcc.firebaseapp.com",
  projectId: "attapon-nbcc",
  storageBucket: "attapon-nbcc.firebasestorage.app",
  messagingSenderId: "155183103836",
  appId: "1:155183103836:web:117cf1eb7ba98403a50b99"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with the custom database ID provided by the environment
export const db = getFirestore(app, "ai-studio-digitalandlifeco-17d18e4a-0c77-4621-97e3-ede56dfc295e");

/**
 * Saves a student's profile to Firestore.
 */
export async function saveStudentToCloud(profile: StudentProfile): Promise<void> {
  const studentRef = doc(db, "students", profile.studentId);
  const dataToSave = {
    ...profile,
    updatedAt: new Date().toISOString()
  };
  await setDoc(studentRef, dataToSave, { merge: true });
}

/**
 * Fetches a student's profile from Firestore.
 */
export async function getStudentFromCloud(studentId: string): Promise<StudentProfile | null> {
  const studentRef = doc(db, "students", studentId);
  const docSnap = await getDoc(studentRef);
  if (docSnap.exists()) {
    return docSnap.data() as StudentProfile;
  }
  return null;
}

/**
 * Saves or updates an inquiry under a student's collection.
 */
export async function saveInquiryToCloud(studentId: string, inquiry: Inquiry): Promise<void> {
  const inquiryRef = doc(db, "students", studentId, "inquiries", inquiry.id);
  const dataToSave = {
    ...inquiry,
    createdAt: inquiry.createdAt || new Date().toISOString()
  };
  await setDoc(inquiryRef, dataToSave, { merge: true });
}

/**
 * Listens to a student's inquiries in real-time.
 */
export function listenToInquiriesFromCloud(
  studentId: string, 
  callback: (inquiries: Inquiry[]) => void
): () => void {
  const inquiriesCol = collection(db, "students", studentId, "inquiries");
  
  return onSnapshot(inquiriesCol, (snapshot) => {
    const list: Inquiry[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as Inquiry);
    });
    // Sort inquiries: replies first or newer first
    list.sort((a, b) => {
      const dateA = a.createdAt || "";
      const dateB = b.createdAt || "";
      return dateB.localeCompare(dateA);
    });
    callback(list);
  }, (err) => {
    console.error("Firestore real-time inquiries snapshot error:", err);
  });
}
