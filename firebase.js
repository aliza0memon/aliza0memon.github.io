/**
 * firebase.js – MoodBrew Café Firebase Configuration
 * =====================================================
 * Handles Firebase initialization, Auth, and Firestore.
 * Replace the firebaseConfig values with your own project credentials.
 *
 * HOW TO SET UP:
 * 1. Go to https://console.firebase.google.com
 * 2. Create a new project (e.g. "moodbrew-cafe")
 * 3. Add a Web app → copy the config object
 * 4. Enable Authentication → Email/Password
 * 5. Enable Firestore Database (Start in test mode for development)
 * 6. Replace the config below with your values
 */

// ──────────────────────────────────────────────────
// YOUR FIREBASE CONFIGURATION
// Replace with values from your Firebase project console
// ──────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyA7EXXMUyEOAUNFYzLEuEzkErTW4QrYva0",
  authDomain: "moodbrew-cafe.firebaseapp.com",
  projectId: "moodbrew-cafe",
  storageBucket: "moodbrew-cafe.firebasestorage.app",
  messagingSenderId: "994851908979",
  appId: "1:994851908979:web:b77c81fa03f9c21b51e906",
  measurementId: "G-ZEZNB91SHV"
};

// ──────────────────────────────────────────────────
// FIREBASE SDK (loaded via CDN in HTML)
// We use the compat version for simplicity
// ──────────────────────────────────────────────────

/** Initialize Firebase app (idempotent) */
function initFirebase() {
  if (typeof firebase === 'undefined') {
    console.error('Firebase SDK not loaded. Check your CDN links in HTML.');
    return false;
  }
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  return true;
}

/** Get Firebase Auth instance */
function getAuth() {
  if (!initFirebase()) return null;
  return firebase.auth();
}

/** Get Firestore instance */
function getFirestore() {
  if (!initFirebase()) return null;
  return firebase.firestore();
}

// ──────────────────────────────────────────────────
// AUTH HELPERS
// ──────────────────────────────────────────────────

/**
 * Create a new user with email and password
 * @param {string} email
 * @param {string} password
 * @param {string} displayName
 * @returns {Promise<UserCredential>}
 */
async function signUp(email, password, displayName) {
  const auth = getAuth();
  if (!auth) throw new Error('Firebase not initialized');

  const cred = await auth.createUserWithEmailAndPassword(email, password);
  // Update display name
  await cred.user.updateProfile({ displayName });
  // Create user document in Firestore
  await createUserProfile(cred.user);
  return cred;
}

/**
 * Sign in with email and password
 * @param {string} email
 * @param {string} password
 * @returns {Promise<UserCredential>}
 */
async function signIn(email, password) {
  const auth = getAuth();
  if (!auth) throw new Error('Firebase not initialized');
  return auth.signInWithEmailAndPassword(email, password);
}

/**
 * Sign out current user
 * @returns {Promise<void>}
 */
async function signOut() {
  const auth = getAuth();
  if (!auth) throw new Error('Firebase not initialized');
  return auth.signOut();
}

/**
 * Get currently signed-in user
 * @returns {User|null}
 */
function getCurrentUser() {
  const auth = getAuth();
  return auth ? auth.currentUser : null;
}

/**
 * Listen to auth state changes
 * @param {function} callback - Called with (user) on change
 * @returns {function} Unsubscribe function
 */
function onAuthStateChange(callback) {
  const auth = getAuth();
  if (!auth) return () => {};
  return auth.onAuthStateChanged(callback);
}

// ──────────────────────────────────────────────────
// FIRESTORE USER PROFILE
// ──────────────────────────────────────────────────

/**
 * Create initial user profile document in Firestore
 * @param {User} user
 */
async function createUserProfile(user) {
  const db = getFirestore();
  if (!db) return;

  const userRef = db.collection('users').doc(user.uid);
  const snap = await userRef.get();

  if (!snap.exists) {
    await userRef.set({
      uid:         user.uid,
      email:       user.email,
      displayName: user.displayName || 'Coffee Lover',
      plan:        'free',          // 'free' | 'premium'
      moodCount:   0,
      createdAt:   firebase.firestore.FieldValue.serverTimestamp(),
      updatedAt:   firebase.firestore.FieldValue.serverTimestamp()
    });
  }
}

/**
 * Get user profile from Firestore
 * @param {string} uid
 * @returns {Promise<Object|null>}
 */
async function getUserProfile(uid) {
  const db = getFirestore();
  if (!db) return null;

  const snap = await db.collection('users').doc(uid).get();
  return snap.exists ? { id: snap.id, ...snap.data() } : null;
}

// ──────────────────────────────────────────────────
// FIRESTORE MOOD HISTORY
// ──────────────────────────────────────────────────

/**
 * Save a mood + coffee recommendation to Firestore
 * @param {string} uid        - User ID
 * @param {string} moodInput  - Raw mood text from user
 * @param {Object} coffee     - Coffee recommendation object
 * @returns {Promise<string>} - Document ID of new record
 */
async function saveMoodHistory(uid, moodInput, coffee) {
  const db = getFirestore();
  if (!db) throw new Error('Firestore not available');

  // Add to user's mood_history sub-collection
  const docRef = await db
    .collection('users')
    .doc(uid)
    .collection('mood_history')
    .add({
      moodInput:  moodInput,
      coffeeName: coffee.name,
      coffeeEmoji: coffee.emoji,
      coffeeDesc: coffee.description,
      coffeeTags: coffee.tags || [],
      timestamp:  firebase.firestore.FieldValue.serverTimestamp(),
      createdAt:  new Date().toISOString()
    });

  // Increment mood count on user profile
  await db.collection('users').doc(uid).update({
    moodCount: firebase.firestore.FieldValue.increment(1),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  return docRef.id;
}

/**
 * Get mood history for a user (most recent first)
 * @param {string} uid
 * @param {number} limit - Max items to fetch (default 20)
 * @returns {Promise<Array>}
 */
async function getMoodHistory(uid, limit = 20) {
  const db = getFirestore();
  if (!db) return [];

  try {
    const snap = await db
      .collection('users')
      .doc(uid)
      .collection('mood_history')
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();

    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    // If index not built yet, fall back to unordered
    console.warn('Firestore orderBy failed, fetching unordered:', err);
    const snap = await db
      .collection('users')
      .doc(uid)
      .collection('mood_history')
      .limit(limit)
      .get();
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() })).reverse();
  }
}

/**
 * Listen to mood history in real-time
 * @param {string}   uid      - User ID
 * @param {function} callback - Called with Array of history items
 * @returns {function} Unsubscribe function
 */
function listenMoodHistory(uid, callback) {
  const db = getFirestore();
  if (!db) return () => {};

  return db
    .collection('users')
    .doc(uid)
    .collection('mood_history')
    .orderBy('timestamp', 'desc')
    .limit(15)
    .onSnapshot(snap => {
      const items = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(items);
    }, err => {
      console.warn('Realtime listener error:', err);
      // Fallback: fetch once
      getMoodHistory(uid, 15).then(callback);
    });
}

// ──────────────────────────────────────────────────
// AUTH GUARD – Call this on protected pages
// ──────────────────────────────────────────────────

/**
 * Redirect unauthenticated users to login page.
 * Call at the top of dashboard.html's script.
 * @param {string} redirectTo - Path to redirect to (default '/login.html')
 * @returns {Promise<User>} Resolves with user if authenticated
 */
function requireAuth(redirectTo = 'login.html') {
  return new Promise((resolve, reject) => {
    const auth = getAuth();
    if (!auth) {
      window.location.href = redirectTo;
      return;
    }

    const unsub = auth.onAuthStateChanged(user => {
      unsub();
      if (user) {
        resolve(user);
      } else {
        window.location.href = redirectTo;
        reject(new Error('Not authenticated'));
      }
    });
  });
}

/**
 * Redirect authenticated users away from auth pages (e.g., login)
 * Call on login.html if you want to skip the auth screen when logged in.
 * @param {string} redirectTo - Dashboard path (default 'dashboard.html')
 */
function redirectIfLoggedIn(redirectTo = 'dashboard.html') {
  const auth = getAuth();
  if (!auth) return;

  const unsub = auth.onAuthStateChanged(user => {
    unsub();
    if (user) {
      window.location.href = redirectTo;
    }
  });
}

// ──────────────────────────────────────────────────
// MOCK MODE (for local dev without Firebase)
// If firebaseConfig.apiKey is still "YOUR_API_KEY",
// the app runs in offline mock mode automatically.
// ──────────────────────────────────────────────────

const MOCK_MODE = firebaseConfig.apiKey === 'YOUR_API_KEY';

if (MOCK_MODE) {
  console.info(
    '🟡 MoodBrew running in MOCK MODE.\n' +
    'Replace firebaseConfig in firebase.js with real values to enable auth & database.'
  );
}

/**
 * Check if running in mock mode (no real Firebase configured)
 * @returns {boolean}
 */
function isMockMode() {
  return MOCK_MODE;
}

// In-memory mock storage for demo without Firebase
const mockDB = {
  user: {
    uid: 'mock-user-001',
    email: 'demo@moodbrew.cafe',
    displayName: 'Coffee Lover',
    plan: 'free',
    moodCount: 0
  },
  history: []
};

// Export to global scope (used in other files)
window.MoodBrewFirebase = {
  initFirebase,
  getAuth,
  getFirestore,
  signUp,
  signIn,
  signOut,
  getCurrentUser,
  onAuthStateChange,
  createUserProfile,
  getUserProfile,
  saveMoodHistory,
  getMoodHistory,
  listenMoodHistory,
  requireAuth,
  redirectIfLoggedIn,
  isMockMode,
  mockDB,
  // Direct firebase reference (for FieldValue, etc.)
  firebase: () => (typeof firebase !== 'undefined' ? firebase : null)
};
