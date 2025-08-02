"use client"

import { useState, useEffect } from "react"
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, doc, Timestamp, arrayUnion, arrayRemove } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Ticket, User, TicketStatus, TicketCategory } from "@/types"

// Helper function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = error => reject(error)
  })
}

export function useTickets(user: User | null) {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log("🔍 useTickets: User state changed", { 
      user: user ? { id: user.id, role: user.role, name: user.name } : null 
    })

    if (!user || !user.id) {
      console.log("❌ useTickets: No user or no user.id, clearing tickets")
      setTickets([])
      setLoading(false)
      return
    }

    console.log("📋 useTickets: Setting up query for user", { 
      userId: user.id, 
      role: user.role 
    })

    let q
    if (user.role === "user") {
      // Temporarily remove orderBy to avoid index requirement
      q = query(collection(db, "tickets"), where("userId", "==", user.id))
      console.log("👤 useTickets: User query - filtering by userId:", user.id)
    } else {
      // For agents/admins, order by updatedAt to see most recent activity
      q = query(collection(db, "tickets"), orderBy("updatedAt", "desc"))
      console.log("👨‍💼 useTickets: Admin/Agent query - showing all tickets")
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      console.log("📊 useTickets: Received snapshot", { 
        docsCount: snapshot.docs.length,
        userRole: user.role,
        userId: user.id,
        queryType: user.role === "user" ? "user-specific" : "all-tickets"
      })

      const ticketData = snapshot.docs.map((doc) => {
        const data = doc.data()
        console.log("🎫 useTickets: Processing ticket", { 
          ticketId: doc.id, 
          ticketUserId: data.userId, 
          currentUserId: user.id,
          match: data.userId === user.id,
          ticketSubject: data.subject
        })
        
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate(),
        }
      }) as Ticket[]

      // Sort tickets for better user experience
      const sortedTickets = ticketData.sort((a, b) => {
        // First, prioritize by status (open tickets first)
        const statusPriority = { 'open': 0, 'in-progress': 1, 'resolved': 2, 'closed': 3 }
        const statusDiff = statusPriority[a.status] - statusPriority[b.status]
        if (statusDiff !== 0) return statusDiff
        
        // Then by priority (high priority first)
        const priorityPriority = { 'high': 0, 'medium': 1, 'low': 2 }
        const priorityDiff = priorityPriority[a.priority] - priorityPriority[b.priority]
        if (priorityDiff !== 0) return priorityDiff
        
        // Finally by updatedAt (most recent first)
        return b.updatedAt.getTime() - a.updatedAt.getTime()
      })

      console.log("✅ useTickets: Final tickets array", { 
        count: sortedTickets.length,
        tickets: sortedTickets.map(t => ({ id: t.id, userId: t.userId, subject: t.subject, status: t.status, priority: t.priority })),
        userRole: user.role,
        userId: user.id
      })

      setTickets(sortedTickets)
      setLoading(false)
    }, (error) => {
      console.error("❌ useTickets: Query error", error)
      console.error("❌ useTickets: Error details", {
        code: error.code,
        message: error.message,
        userRole: user.role,
        userId: user.id
      })
      setLoading(false)
    })

    return unsubscribe
  }, [user?.id, user?.role]) // Changed dependency to be more specific

  const createTicket = async (
    subject: string,
    description: string,
    category: TicketCategory,
    priority: "low" | "medium" | "high",
    files?: File[],
  ) => {
    console.log("🎫 createTicket: Starting ticket creation", { 
      user: user ? { id: user.id, role: user.role } : null,
      subject,
      category,
      priority,
      filesCount: files?.length || 0
    })

    if (!user) throw new Error("User not authenticated")

    let attachments: Array<{ name: string; data: string; type: string }> = []

    if (files && files.length > 0) {
      console.log("📎 createTicket: Processing attachments", { count: files.length })
      const uploadPromises = files.map(async (file) => {
        console.log("📁 createTicket: Processing file", { 
          name: file.name, 
          size: file.size, 
          type: file.type 
        })
        
        // Check file size (limit to 5MB for base64)
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`File ${file.name} is too large. Maximum size is 5MB.`)
        }
        
        const base64Data = await fileToBase64(file)
        console.log("✅ createTicket: File converted to base64", { 
          name: file.name, 
          base64Length: base64Data.length 
        })
        
        return {
          name: file.name,
          data: base64Data,
          type: file.type
        }
      })
      attachments = await Promise.all(uploadPromises)
      console.log("📎 createTicket: All attachments processed", { count: attachments.length })
    }

    const ticketData = {
      subject,
      description,
      category,
      status: "open" as TicketStatus,
      priority,
      userId: user.id,
      attachments,
      commentCount: 0,
      upvotes: [],
      downvotes: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    }

    console.log("💾 createTicket: Saving ticket to Firestore", { 
      ticketData: { ...ticketData, attachments: `[${attachments.length} files]` }
    })

    const result = await addDoc(collection(db, "tickets"), ticketData)
    
    console.log("✅ createTicket: Ticket created successfully", { 
      ticketId: result.id,
      userId: user.id
    })

    return result
  }

  const updateTicketStatus = async (ticketId: string, status: TicketStatus) => {
    if (!user || (user.role !== "agent" && user.role !== "admin")) {
      throw new Error("Unauthorized")
    }

    await updateDoc(doc(db, "tickets", ticketId), {
      status,
      updatedAt: Timestamp.now(),
    })
  }

  const voteTicket = async (ticketId: string, voteType: "upvote" | "downvote") => {
    if (!user) throw new Error("User not authenticated")

    const ticketRef = doc(db, "tickets", ticketId)
    
    if (voteType === "upvote") {
      // Add user to upvotes, remove from downvotes if present
      await updateDoc(ticketRef, {
        upvotes: arrayUnion(user.id),
        downvotes: arrayRemove(user.id),
        updatedAt: Timestamp.now(),
      })
    } else {
      // Add user to downvotes, remove from upvotes if present
      await updateDoc(ticketRef, {
        downvotes: arrayUnion(user.id),
        upvotes: arrayRemove(user.id),
        updatedAt: Timestamp.now(),
      })
    }
  }

  return {
    tickets,
    loading,
    createTicket,
    updateTicketStatus,
    voteTicket,
  }
}
