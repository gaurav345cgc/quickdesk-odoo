"use client"

import { useState, useEffect } from "react"
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  increment,
  Timestamp,
} from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { Comment, User } from "@/types"

export function useComments(ticketId: string | null) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log("💬 useComments: Setting up comments listener", { ticketId })
    
    if (!ticketId) {
      console.log("💬 useComments: No ticketId, clearing comments")
      setComments([])
      setLoading(false)
      return
    }

    // Temporarily remove orderBy to avoid index requirement
    const q = query(collection(db, "comments"), where("ticketId", "==", ticketId))
    console.log("💬 useComments: Query setup", { ticketId })

    const unsubscribe = onSnapshot(q, (snapshot) => {
      console.log("💬 useComments: Received comments snapshot", { 
        ticketId, 
        commentsCount: snapshot.docs.length 
      })
      
      const commentData = snapshot.docs.map((doc) => {
        const data = doc.data()
        console.log("💬 useComments: Processing comment", { 
          commentId: doc.id, 
          ticketId: data.ticketId, 
          userId: data.userId,
          userName: data.userName,
          userRole: data.userRole
        })
        
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate(),
        }
      }) as Comment[]

      // Sort comments by creation time (oldest first)
      const sortedComments = commentData.sort((a, b) => 
        a.createdAt.getTime() - b.createdAt.getTime()
      )

      console.log("💬 useComments: Final comments array", { 
        ticketId, 
        count: sortedComments.length,
        comments: sortedComments.map(c => ({ id: c.id, userName: c.userName, userRole: c.userRole }))
      })

      setComments(sortedComments)
      setLoading(false)
    }, (error) => {
      console.error("💬 useComments: Query error", error)
      setLoading(false)
    })

    return unsubscribe
  }, [ticketId])

  const addComment = async (ticketId: string, content: string, user: User) => {
    console.log("💬 addComment: Starting comment creation", { 
      ticketId, 
      content: content.substring(0, 50) + "...", 
      user: { id: user.id, name: user.name, role: user.role } 
    })
    
    const commentData = {
      ticketId,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      content,
      createdAt: Timestamp.now(),
    }

    console.log("💬 addComment: Comment data prepared", { 
      commentData: { ...commentData, content: content.substring(0, 50) + "..." } 
    })

    try {
      const commentRef = await addDoc(collection(db, "comments"), commentData)
      console.log("💬 addComment: Comment created successfully", { commentId: commentRef.id })

      // Update comment count on ticket
      await updateDoc(doc(db, "tickets", ticketId), {
        commentCount: increment(1),
        updatedAt: Timestamp.now(),
      })
      console.log("💬 addComment: Ticket comment count updated")
      
    } catch (error) {
      console.error("💬 addComment: Error creating comment", error)
      throw error
    }
  }

  return {
    comments,
    loading,
    addComment,
  }
}
