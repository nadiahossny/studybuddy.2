# Study Buddy Database Setup Guide

## Overview

For **low-latency, real-time data synchronization** with photo storage, here's the recommended setup:

---

## **Recommended: Firebase (Firestore + Cloud Storage)**

### Why Firebase?

- ✅ **Ultra-low latency** (real-time updates in < 100ms)
- ✅ **NoSQL database** (flexible schema for mixed data types)
- ✅ **Built-in photo storage** (Firebase Cloud Storage)
- ✅ **Free tier** generous (1GB storage, 50K reads/day)
- ✅ **Offline support** (automatic sync when online)
- ✅ **Zero server maintenance**
- ✅ **Perfect for React** (SDK is lightweight)

### Setup Steps

#### 1. Create Firebase Project

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize project
firebase init firestore
firebase init storage
firebase init auth
```

#### 2. Update Firebase Config (`src/services/firebase.js`)

```javascript
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
```

#### 3. Firestore Structure

```
users/
├── {uid}/
│   ├── profile (document)
│   │   ├── displayName: string
│   │   ├── email: string
│   │   ├── character: { type: "emoji" | "photo", value: string }
│   │   ├── theme: string
│   │   ├── createdAt: timestamp
│   │
│   ├── tasks/ (collection)
│   │   └── {taskId} (document)
│   │       ├── title: string
│   │       ├── priority: "urgent-important" | "urgent-not" | "not-urgent-important" | "not-urgent-not"
│   │       ├── completed: boolean
│   │       ├── dueDate: timestamp
│   │       ├── createdAt: timestamp
│   │
│   ├── sessions/ (collection)
│   │   └── {sessionId} (document)
│   │       ├── duration: number (minutes)
│   │       ├── date: timestamp
│   │       ├── type: "pomodoro" | "break"
│   │       ├── completed: boolean
│   │
│   ├── notes/ (collection)
│   │   └── {noteId} (document)
│   │       ├── title: string
│   │       ├── content: string
│   │       ├── type: "text" | "draw"
│   │       ├── drawingUrl: string (Cloud Storage URL, if type = "draw")
│   │       ├── createdAt: timestamp
│   │       ├── updatedAt: timestamp
│   │
│   ├── activityLog/ (collection)
│   │   └── {logId} (document)
│   │       ├── action: string
│   │       ├── timestamp: timestamp
│   │       ├── category: "task" | "session" | "note" | "game" | "coloring"
```

#### 4. Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Only authenticated users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;

      match /tasks/{taskId} {
        allow read, write: if request.auth.uid == userId;
      }

      match /sessions/{sessionId} {
        allow read, write: if request.auth.uid == userId;
      }

      match /notes/{noteId} {
        allow read, write: if request.auth.uid == userId;
      }

      match /activityLog/{logId} {
        allow read, write: if request.auth.uid == userId;
      }
    }
  }
}
```

#### 5. Cloud Storage Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // User's own photos
    match /users/{userId}/character/{allPaths=**} {
      allow read, write: if request.auth.uid == userId;
    }

    match /users/{userId}/drawings/{allPaths=**} {
      allow read, write: if request.auth.uid == userId;
    }

    match /users/{userId}/colorings/{allPaths=**} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}
```

---

## **Alternative: SQLite (Local-only)**

### When to Use

- Desktop/Electron app
- Offline-first requirement
- No cloud sync needed
- Maximum data privacy

### Setup

```bash
npm install sqlite3 better-sqlite3
```

**Pros:**

- ✅ Zero latency (local)
- ✅ No internet required
- ✅ Maximum privacy

**Cons:**

- ❌ No cloud sync
- ❌ No real-time updates across devices
- ❌ Manual backup required
- ❌ Not suitable for mobile/web

---

## **Alternative: PostgreSQL (Self-hosted)**

### When to Use

- Multiple servers needed
- Complex queries required
- Enterprise requirements

### Setup

```bash
npm install pg
npm install prisma @prisma/client
npx prisma init
```

**Pros:**

- ✅ Powerful SQL queries
- ✅ Transaction support
- ✅ Self-hosted control

**Cons:**

- ❌ High latency (typically 50-500ms)
- ❌ Requires server management
- ❌ Higher complexity
- ❌ Costlier than Firebase

---

## **RECOMMENDATION: Firebase Firestore**

### Implementation Steps

#### 1. Install Dependencies

```bash
npm install firebase
```

#### 2. Create Firestore Hooks

Create `src/hooks/useFirestore.js`:

```javascript
import { useCallback } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../services/firebase";

export const useFirestore = (collectionName) => {
  const addDocument = useCallback(
    async (data) => {
      const ref = collection(db, collectionName);
      return await addDoc(ref, { ...data, createdAt: new Date() });
    },
    [collectionName],
  );

  const updateDocument = useCallback(
    async (docId, data) => {
      const ref = doc(db, collectionName, docId);
      return await updateDoc(ref, { ...data, updatedAt: new Date() });
    },
    [collectionName],
  );

  const deleteDocument = useCallback(
    async (docId) => {
      const ref = doc(db, collectionName, docId);
      return await deleteDoc(ref);
    },
    [collectionName],
  );

  const getDocuments = useCallback(
    async (userId) => {
      const ref = collection(db, collectionName);
      const q = query(ref, where("userId", "==", userId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    },
    [collectionName],
  );

  // Real-time listener
  const subscribeToDocuments = useCallback(
    (userId, callback) => {
      const ref = collection(db, collectionName);
      const q = query(ref, where("userId", "==", userId));
      return onSnapshot(q, (snapshot) => {
        const docs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        callback(docs);
      });
    },
    [collectionName],
  );

  return {
    addDocument,
    updateDocument,
    deleteDocument,
    getDocuments,
    subscribeToDocuments,
  };
};
```

#### 3. Create Cloud Storage Hook

Create `src/hooks/useStorage.js`:

```javascript
import { useCallback } from "react";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "../services/firebase";

export const useStorage = () => {
  const uploadFile = useCallback(async (path, file) => {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  }, []);

  const uploadBase64 = useCallback(async (path, base64String) => {
    const storageRef = ref(storage, path);
    const blob = await fetch(base64String).then((res) => res.blob());
    const snapshot = await uploadBytes(storageRef, blob);
    return await getDownloadURL(snapshot.ref);
  }, []);

  const deleteFile = useCallback(async (path) => {
    const storageRef = ref(storage, path);
    return await deleteObject(storageRef);
  }, []);

  return {
    uploadFile,
    uploadBase64,
    deleteFile,
  };
};
```

#### 4. Update DataContext to Sync with Firestore

Update `src/context/DataContext.jsx` to use these hooks for real-time sync.

---

## **Environmental Variables**

Create `.env.local`:

```
REACT_APP_FIREBASE_API_KEY=xxx
REACT_APP_FIREBASE_AUTH_DOMAIN=xxx
REACT_APP_FIREBASE_PROJECT_ID=xxx
REACT_APP_FIREBASE_STORAGE_BUCKET=xxx
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=xxx
REACT_APP_FIREBASE_APP_ID=xxx
```

---

## **Performance Tips**

1. **Indexing**: Create Firestore indexes for common queries
2. **Pagination**: Implement query cursors for large collections
3. **Caching**: Use local state + Firestore for offline support
4. **Compression**: Compress photos before upload (~100-200KB ideal)
5. **Batch writes**: Use writeBatch for multiple updates

---

## **Migration Path**

- **Phase 1**: Firebase Firestore + Cloud Storage (current recommendation)
- **Phase 2**: Add offline support with IndexedDB
- **Phase 3**: Implement PWA for app installation
- **Phase 4**: Optional: Add PostgreSQL for analytics

---

## **Cost Estimate (Firebase Free Tier)**

| Service           | Free Tier | Typical App                    |
| ----------------- | --------- | ------------------------------ |
| Firestore Storage | 1 GB      | ✅ Covers 100+ users           |
| Firestore Reads   | 50K/day   | ✅ Covers 1000+ active users   |
| Cloud Storage     | 5 GB      | ✅ Covers 50 users with photos |
| Auth              | Unlimited | ✅ Unlimited                   |

**Estimated paid cost for 10K users**: $50-200/month

---

## **Questions?**

Firestore is the perfect choice for a collaborative study app because:

1. Real-time synchronization (no polling needed)
2. Built-in photo storage
3. Automatic offline support
4. Zero infrastructure costs
5. Enterprise-grade security
6. Scales infinitely

**Start with Firebase Firestore + Cloud Storage!** 🚀
