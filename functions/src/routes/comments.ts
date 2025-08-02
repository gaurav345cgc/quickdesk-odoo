import { Router } from "express"
import * as admin from "firebase-admin"
import { authenticateUser, type AuthenticatedRequest } from "../middleware/auth"
import { validateBody, validateParams, schemas } from "../middleware/validation"

const router = Router()
const db = admin.firestore()

// Add comment to ticket
router.post(
  "/:ticketId",
  authenticateUser,
  validateParams(schemas.idParam),
  validateBody(schemas.commentCreate),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { ticketId } = req.params
      const { content } = req.body

      // Check if ticket exists and user has access
      const ticketDoc = await db.collection("tickets").doc(ticketId).get()
      if (!ticketDoc.exists) {
        return res.status(404).json({ error: "Ticket not found" })
      }

      const ticketData = ticketDoc.data()!

      // Users can only comment on their own tickets, agents/admins can comment on any
      if (req.userRole === "user" && ticketData.userId !== req.user!.uid) {
        return res.status(403).json({ error: "Access denied" })
      }

      // Get user info
      const userDoc = await db.collection("users").doc(req.user!.uid).get()
      const userData = userDoc.data()!

      // Create comment
      const commentData = {
        ticketId,
        userId: req.user!.uid,
        userName: userData.name,
        userRole: req.userRole,
        content,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      }

      const commentRef = await db.collection("comments").add(commentData)

      // Update ticket comment count and last updated
      await db
        .collection("tickets")
        .doc(ticketId)
        .update({
          commentCount: admin.firestore.FieldValue.increment(1),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        })

      res.status(201).json({
        message: "Comment added successfully",
        commentId: commentRef.id,
      })
    } catch (error) {
      console.error("Add comment error:", error)
      res.status(500).json({ error: "Failed to add comment" })
    }
  },
)

// Get comments for a ticket
router.get("/:ticketId", authenticateUser, validateParams(schemas.idParam), async (req: AuthenticatedRequest, res) => {
  try {
    const { ticketId } = req.params

    // Check if ticket exists and user has access
    const ticketDoc = await db.collection("tickets").doc(ticketId).get()
    if (!ticketDoc.exists) {
      return res.status(404).json({ error: "Ticket not found" })
    }

    const ticketData = ticketDoc.data()!

    // Users can only see comments on their own tickets
    if (req.userRole === "user" && ticketData.userId !== req.user!.uid) {
      return res.status(403).json({ error: "Access denied" })
    }

    const commentsSnapshot = await db
      .collection("comments")
      .where("ticketId", "==", ticketId)
      .orderBy("createdAt", "asc")
      .get()

    const comments = commentsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ comments })
  } catch (error) {
    console.error("Fetch comments error:", error)
    res.status(500).json({ error: "Failed to fetch comments" })
  }
})

export { router as commentRoutes }
