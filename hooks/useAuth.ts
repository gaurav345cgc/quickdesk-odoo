"use client"

import { useState, useEffect } from "react"
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { auth, db } from "@/lib/firebase"
import type { User, UserRole } from "@/types"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log("🔐 useAuth: Setting up auth state listener")
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log("🔐 useAuth: Auth state changed", { 
        firebaseUser: firebaseUser ? { uid: firebaseUser.uid, email: firebaseUser.email } : null 
      })
      
      if (firebaseUser) {
        console.log("🔐 useAuth: Fetching user document", { uid: firebaseUser.uid })
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid))
        
        if (userDoc.exists()) {
          const userData = userDoc.data()
          console.log("🔐 useAuth: User document found", { 
            uid: firebaseUser.uid,
            userData: { name: userData.name, role: userData.role, email: userData.email }
          })
          
          const user = {
            id: firebaseUser.uid,
            name: userData.name,
            email: firebaseUser.email!,
            role: userData.role,
            createdAt: userData.createdAt?.toDate(),
            lastLogin: userData.lastLogin?.toDate(),
          }
          
          console.log("🔐 useAuth: Setting user state", { 
            id: user.id, 
            role: user.role, 
            name: user.name 
          })
          
          setUser(user)
        } else {
          console.log("❌ useAuth: User document not found", { uid: firebaseUser.uid })
          
          // Try to create the user document if it doesn't exist
          try {
            console.log("🔐 useAuth: Attempting to create missing user document")
            const userData = {
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email!,
              role: 'user' as UserRole,
              createdAt: new Date(),
              lastLogin: new Date(),
            }
            
            await setDoc(doc(db, "users", firebaseUser.uid), userData)
            console.log("🔐 useAuth: User document created successfully")
            
            // Set the user state with the created data
            const user = {
              id: firebaseUser.uid,
              name: userData.name,
              email: userData.email,
              role: userData.role,
              createdAt: userData.createdAt,
              lastLogin: userData.lastLogin,
            }
            
            console.log("🔐 useAuth: Setting user state after creation", { 
              id: user.id, 
              role: user.role, 
              name: user.name 
            })
            
            setUser(user)
          } catch (createError) {
            console.error("🔐 useAuth: Failed to create user document", createError)
            setUser(null)
          }
        }
      } else {
        console.log("🔐 useAuth: No firebase user, setting user to null")
        setUser(null)
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const login = async (email: string, password: string) => {
    const result = await signInWithEmailAndPassword(auth, email, password)

    // Update last login
    await setDoc(
      doc(db, "users", result.user.uid),
      {
        lastLogin: new Date(),
      },
      { merge: true },
    )

    return result
  }

  const register = async (email: string, password: string, name: string, role: UserRole = "user") => {
    console.log("🔐 register: Starting user registration", { email, name, role })
    
    try {
      // Step 1: Create Firebase Auth user
      const result = await createUserWithEmailAndPassword(auth, email, password)
      console.log("🔐 register: Firebase auth user created", { uid: result.user.uid })

      // Step 2: Wait a moment for auth state to propagate
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Step 3: Create user document in Firestore
      const userData = {
        name,
        email,
        role,
        createdAt: new Date(),
        lastLogin: new Date(),
      }
      
      console.log("🔐 register: Creating user document", { uid: result.user.uid, userData })
      
      try {
        await setDoc(doc(db, "users", result.user.uid), userData)
        console.log("🔐 register: User document created successfully")
      } catch (firestoreError) {
        console.error("🔐 register: Firestore error", firestoreError)
        // If Firestore fails, we should still allow the user to proceed
        // The user document can be created later when they first access the app
        console.log("🔐 register: Continuing without Firestore document for now")
      }

      return result
    } catch (error) {
      console.error("🔐 register: Error during registration", error)
      throw error
    }
  }

  const logout = () => signOut(auth)

  return {
    user,
    loading,
    login,
    register,
    logout,
  }
}
