import { doc, getDoc, setDoc, collection, query, where, getDocs } from "firebase/firestore"
import { auth, db } from "./config"
import { updatePassword, updateEmail, reauthenticateWithCredential, EmailAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth"

// Generate unique member ID with RF prefix and 6 digits
export const generateUniqueMemberId = async (): Promise<string> => {
  try {
    // Generate a 6-digit random number
    const randomDigits = Math.floor(100000 + Math.random() * 900000).toString()
    const memberId = `RF-${randomDigits}`
    
    // Check if this member ID already exists
    const usersRef = collection(db, "users")
    const q = query(usersRef, where("memberId", "==", memberId))
    const querySnapshot = await getDocs(q)
    
    if (!querySnapshot.empty) {
      // If ID exists, generate a new one recursively
      return generateUniqueMemberId()
    }
    
    return memberId
  } catch (error) {
    console.error("Error generating unique member ID:", error)
    // Fallback to simple random ID
    const fallbackDigits = Math.floor(100000 + Math.random() * 900000).toString()
    return `RF-${fallbackDigits}`
  }
}

// Update user email and password with re-authentication
export const updateUserEmailAndPassword = async (
  currentPassword: string,
  newEmail: string,
  newPassword: string,
  userEmail: string
) => {
  try {
    // Single database query to get user data
    const usersRef = collection(db, "users")
    const q = query(usersRef, where("email", "==", userEmail))
    const querySnapshot = await getDocs(q)
    
    if (querySnapshot.empty) {
      throw new Error("User not found")
    }
    
    const userDoc = querySnapshot.docs[0]
    const userData = userDoc.data()
    
    // Verify current password
    const expectedPassword = userData.passwordHash || "admin12345"
    if (expectedPassword !== currentPassword) {
      throw new Error("Current password is incorrect")
    }
    
    // Update Firebase Auth FIRST so both stay in sync
    if (auth.currentUser && auth.currentUser.email === userEmail) {
      await updateEmail(auth.currentUser, newEmail)
      await updatePassword(auth.currentUser, newPassword)
    }
    
    // Only update Firestore after Firebase Auth succeeds
    const userRef = doc(db, "users", userDoc.id)
    await setDoc(userRef, { 
      email: newEmail,
      passwordHash: newPassword,
      lastPasswordUpdate: new Date()
    }, { merge: true })
    
    return { success: true }
  } catch (error) {
    console.error("Error updating email and password:", error)
    throw error
  }
}

// Update user password with re-authentication - optimized
export const updateUserPasswordWithReauth = async (
  currentPassword: string,
  newPassword: string,
  userEmail: string
) => {
  try {
    // Single database query to get user data
    const usersRef = collection(db, "users")
    const q = query(usersRef, where("email", "==", userEmail))
    const querySnapshot = await getDocs(q)
    
    if (querySnapshot.empty) {
      throw new Error("User not found")
    }
    
    const userDoc = querySnapshot.docs[0]
    const userData = userDoc.data()
    
    // Verify current password
    const expectedPassword = userData.passwordHash || "admin12345"
    if (expectedPassword !== currentPassword) {
      throw new Error("Current password is incorrect")
    }
    
    // Update Firebase Auth FIRST so both stay in sync
    if (auth.currentUser && auth.currentUser.email === userEmail) {
      await updatePassword(auth.currentUser, newPassword)
    }
    
    // Only update Firestore after Firebase Auth succeeds
    const userRef = doc(db, "users", userDoc.id)
    await setDoc(userRef, { 
      passwordHash: newPassword,
      lastPasswordUpdate: new Date()
    }, { merge: true })
    
    return { success: true }
  } catch (error) {
    console.error("Error updating password:", error)
    throw error
  }
}

// Custom authentication session management
export const checkCustomAuthSession = (): any => {
  try {
    const session = localStorage.getItem('customAuthSession')
    if (session) {
      const parsedSession = JSON.parse(session)
      if (parsedSession.expiresAt && new Date(parsedSession.expiresAt) > new Date()) {
        return parsedSession.user
      } else {
        clearCustomAuthSession()
        return null
      }
    }
    return null
  } catch (error) {
    console.error("Error checking custom auth session:", error)
    return null
  }
}

export const saveCustomAuthSession = (userData: any, docId: string) => {
  try {
    const sessionData = {
      user: { ...userData, uid: docId },
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    }
    localStorage.setItem('customAuthSession', JSON.stringify(sessionData))
    console.log("✅ Custom auth session saved for admin")
  } catch (error) {
    console.error("Error saving custom auth session:", error)
  }
}

export const clearCustomAuthSession = () => {
  try {
    localStorage.removeItem('customAuthSession')
    console.log("✅ Custom auth session cleared")
  } catch (error) {
    console.error("Error clearing custom auth session:", error)
  }
}

// Utility function to create admin user with custom password
export const createAdminUser = async (email: string, password: string, name: string) => {
  try {
    const usersRef = collection(db, "users")
    
    // Check if user already exists
    const q = query(usersRef, where("email", "==", email))
    const querySnapshot = await getDocs(q)
    
    if (!querySnapshot.empty) {
      throw new Error("User with this email already exists")
    }
    
    // Generate unique member ID
    const memberId = await generateUniqueMemberId()
    const now = new Date()
    
    // Create admin user data
    const userData = {
      uid: `admin_${Date.now()}`, // Temporary UID for admin users
      memberId,
      email,
      name,
      role: "admin",
      createdAt: now,
      memberSince: now,
      lastLoginAt: now,
      profileComplete: true,
      passwordHash: password // Store custom password for admin
    }
    
    // Save to Firestore (using email as document ID for easy lookup)
    await setDoc(doc(db, "users", `admin_${email.replace(/[^a-zA-Z0-9]/g, '_')}`), userData)
    
    console.log(`✅ Admin user created: ${email}`)
    return userData
  } catch (error) {
    console.error("Error creating admin user:", error)
    throw error
  }
}

// Optimized admin authentication - simplified and faster
export const adminLogin = async (email: string, password: string) => {
  try {
    // Single database query to get user data
    const usersRef = collection(db, "users")
    const q = query(usersRef, where("email", "==", email))
    const querySnapshot = await getDocs(q)
    
    if (querySnapshot.empty) {
      throw new Error("User not found")
    }
    
    // Skip documents that were migrated to a new UID
    const activeDocs = querySnapshot.docs.filter(d => !d.data().isDeleted)
    if (activeDocs.length === 0) {
      throw new Error("User not found")
    }
    
    const userDoc = activeDocs[0]
    const userData = userDoc.data()
    
    if (userData.role !== 'admin') {
      throw new Error("User is not an admin")
    }
    
    // Verify password against Firestore
    const expectedPassword = userData.passwordHash || "admin12345"
    if (expectedPassword !== password) {
      throw new Error("Invalid password")
    }
    
    // Try Firebase Auth with the provided password
    try {
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password)
      
      // If the Firebase Auth UID differs from the Firestore doc ID,
      // migrate the admin document to match the Auth UID.
      if (firebaseUser.uid !== userDoc.id) {
        const updatedData = { ...userData, uid: firebaseUser.uid }
        await setDoc(doc(db, "users", firebaseUser.uid), updatedData, { merge: true })
        try { await setDoc(doc(db, "users", userDoc.id), { isDeleted: true, migratedTo: firebaseUser.uid }, { merge: true }) } catch (_) {}
        return updatedData
      }
      
      return { ...userData, uid: firebaseUser.uid }
    } catch (firebaseError: any) {
      if (firebaseError.code === 'auth/user-not-found') {
        // No Firebase Auth user exists yet — create one with the verified password
        const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password)
        
        const updatedData = { ...userData, uid: firebaseUser.uid }
        await setDoc(doc(db, "users", firebaseUser.uid), updatedData, { merge: true })
        // Mark old document so future email queries don't pick it up
        if (firebaseUser.uid !== userDoc.id) {
          try { await setDoc(doc(db, "users", userDoc.id), { isDeleted: true, migratedTo: firebaseUser.uid }, { merge: true }) } catch (_) {}
        }
        
        return updatedData
      } else if (firebaseError.code === 'auth/invalid-credential' || firebaseError.code === 'auth/wrong-password') {
        // Firebase Auth password is out of sync with Firestore passwordHash.
        // The Firestore password was already verified above.
        // Send a password reset email so the admin can re-sync manually.
        console.warn('⚠️ Firebase Auth password out of sync for admin:', email)
        
        try {
          await sendPasswordResetEmail(auth, email)
        } catch (resetError) {
          console.warn('Could not send password reset email:', resetError)
        }
        
        throw new Error(
          "Your password is correct but needs a one-time sync. " +
          "A password reset email has been sent to your inbox. " +
          "Click the link and set the SAME password you just used, then log in again."
        )
      } else {
        throw firebaseError
      }
    }
    
  } catch (error) {
    console.error("Admin login error:", error)
    throw error
  }
}

// Simplified authentication - use Firebase Auth for all users
export const optimizedLogin = async (email: string, password: string) => {
  try {
    // Single database query to get user data
    const usersRef = collection(db, "users")
    const q = query(usersRef, where("email", "==", email))
    const querySnapshot = await getDocs(q)
    
    if (querySnapshot.empty) {
      throw new Error("User not found")
    }
    
    // Skip documents that were migrated to a new UID
    const activeDocs = querySnapshot.docs.filter(d => !d.data().isDeleted)
    const userDoc = activeDocs.length > 0 ? activeDocs[0] : querySnapshot.docs[0]
    const userData = userDoc.data()
    
    // For admin users, use special admin authentication
    if (userData.role === 'admin' && userData.passwordHash) {
      return await adminLogin(email, password)
    }
    
    // For regular users, use standard Firebase Auth
    try {
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password)
      
      // Update the user document with Firebase UID if needed
      if (firebaseUser.uid !== userDoc.id && firebaseUser.uid !== userData.uid) {
        await setDoc(doc(db, "users", firebaseUser.uid), {
          ...userData,
          uid: firebaseUser.uid
        }, { merge: true })
      }
      
      return userData
    } catch (firebaseError: any) {
      if (firebaseError.code === 'auth/user-not-found') {
        // User doesn't exist in Firebase Auth, create them
        const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password)
        
        // Update the user document with Firebase UID
        await setDoc(doc(db, "users", firebaseUser.uid), {
          ...userData,
          uid: firebaseUser.uid
        }, { merge: true })
        
        return userData
      } else if (firebaseError.code === 'auth/wrong-password' || firebaseError.code === 'auth/invalid-credential') {
        throw new Error("Invalid password")
      } else {
        throw firebaseError
      }
    }
    
  } catch (error) {
    console.error("Login error:", error)
    throw error
  }
}
