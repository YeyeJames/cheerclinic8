
import { DataService } from './dataService';
import { initializeApp, getApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot, Firestore } from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigured } from './firebaseConfig';

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

let firebaseApp: FirebaseApp | null = null;
let db: Firestore | null = null;

const getDb = (): Firestore | null => {
  if (!isFirebaseConfigured()) return null;
  
  try {
    // 取得或初始化 App
    if (!firebaseApp) {
      const apps = getApps();
      firebaseApp = apps.length === 0 ? initializeApp(firebaseConfig) : apps[0];
    }
    
    // 關鍵：將 firebaseApp 傳入 getFirestore，確保實例共享
    if (!db && firebaseApp) {
      db = getFirestore(firebaseApp);
    }
    return db;
  } catch (error) {
    console.error("Firebase Initialization Failed:", error);
    return null;
  }
};

const CLINIC_DOC_REF = 'clinics/cheer-clinic-main';

export const CloudService = {
  uploadData: async (data?: any): Promise<boolean> => {
    const database = getDb();
    if (!database) return true; // 本地模式

    const payload = data || DataService.getAllData();
    
    try {
      const docRef = doc(database, CLINIC_DOC_REF);
      await setDoc(docRef, {
        ...payload,
        lastUpdated: new Date().toISOString(),
        updatedBy: 'System' 
      });
      return true;
    } catch (error) {
      console.error('Cloud upload error:', error);
      throw error;
    }
  },

  subscribeToClinicData: (onDataUpdate: (data: any) => void) => {
    const database = getDb();
    if (!database) return () => {};

    try {
        const docRef = doc(database, CLINIC_DOC_REF);
        return onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            onDataUpdate(docSnap.data());
          }
        }, (error) => {
          console.error("Cloud subscription error:", error);
        });
    } catch (e) {
        console.error("Failed to setup cloud subscription:", e);
        return () => {};
    }
  }
};
