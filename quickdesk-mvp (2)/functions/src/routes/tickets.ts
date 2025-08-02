import { Router } from "express"
import * as admin from "firebase-admin"
import { authenticateUser, requireAgentOrAdmin, type AuthenticatedRequest } from "../middleware/auth"
import { validateBody, validateParams, schemas } from "../middleware/validation"

const router = Router()
const db = admin.firestore()

// Create ticket
router.post("/", authenticateUser, validateBody(schemas.ticketCreate), async (req: AuthenticatedRequest, res) => {
  try {
    const { subject, description, category, priority, attachments } = req.body

    const ticketData = {
      subject,
      description,
      category,
      priority: priority || "medium",
      status: "open",
      userId: req.user!.uid,
      assignedTo: null,
      attachments: attachments || [],
      commentCount: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }

    const ticketRef = await db.collection("tickets").add(ticketData)

    res.status(201).json({
      message: "Ticket created successfully",
      ticketId: ticketRef.id,
    })
  } catch (error) {
    console.error("Ticket creation error:", error)
    res.status(500).json({ error: "Failed to create ticket" })
  }
})

// Get user's tickets
router.get("/my", authenticateUser, async (req: AuthenticatedRequest, res) => {
  try {
    const { status, category, limit = "20", offset = "0" } = req.query

    let query = db.collection("tickets").where("userId", "==", req.user!.uid).orderBy("updatedAt", "desc")

    if (status) {
      query = query.where("status", "==", status)
    }
    if (category) {
      query = query.where("category", "==", category)
    }

    const snapshot = await query
      .limit(Number.parseInt(limit as string))
      .offset(Number.parseInt(offset as string))
      .get()

    const tickets = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ tickets, total: tickets.length })
  } catch (error) {
    console.error("Fetch tickets error:", error)
    res.status(500).json({ error: "Failed to fetch tickets" })
  }
})

// Get all tickets (agents/admins only)
router.get("/", authenticateUser, requireAgentOrAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const { status, category, userId, assignedTo, limit = "50", offset = "0" } = req.query

    let query = db.collection("tickets").orderBy("updatedAt", "desc")

    if (status) {
      query = query.where("status", "==", status)
    }
    if (category) {
      query = query.where("category", "==", category)
    }
    if (userId) {
      query = query.where("userId", "==", userId)
    }
    if (assignedTo) {
      query = query.where("assignedTo", "==", assignedTo)
    }

    const snapshot = await query
      .limit(Number.parseInt(limit as string))
      .offset(Number.parseInt(offset as string))
      .get()

    const tickets = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ tickets, total: tickets.length })
  } catch (error) {
    console.error("Fetch all tickets error:", error)
    res.status(500).json({ error: "Failed to fetch tickets" })
  }
})

// Get ticket by ID
router.get("/:id", authenticateUser, validateParams(schemas.idParam), async (req: AuthenticatedRequest, res) => {
  try {
    const ticketDoc = await db.collection("tickets").doc(req.params.id).get()

    if (!ticketDoc.exists) {
      return res.status(404).json({ error: "Ticket not found" })
    }

    const ticketData = ticketDoc.data()!

    // Check permissions - users can only see their own tickets
    if (req.userRole === "user" && ticketData.userId !== req.user!.uid) {
      return res.status(403).json({ error: "Access denied" })
    }

    // Get comments
    const commentsSnapshot = await db
      .collection("comments")
      .where("ticketId", "==", req.params.id)
      .orderBy("createdAt", "asc")
      .get()

    const comments = commentsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({
      ticket: {
        id: ticketDoc.id,
        ...ticketData,
      },
      comments,
    })
  } catch (error) {
    console.error("Fetch ticket error:", error)
    res.status(500).json({ error: "Failed to fetch ticket" })
  }
})

// Update ticket status
router.patch(
  "/:id/status",
  authenticateUser,
  requireAgentOrAdmin,
  validateParams(schemas.idParam),
  validateBody(schemas.ticketStatusUpdate),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { status } = req.body

      const ticketRef = db.collection("tickets").doc(req.params.id)
      const ticketDoc = await ticketRef.get()

      if (!ticketDoc.exists) {
        return res.status(404).json({ error: "Ticket not found" })
      }

      await ticketRef.update({
        status,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        ...(status === "in-progress" && !ticketDoc.data()!.assignedTo ? { assignedTo: req.user!.uid } : {}),
      })

      res.json({ message: "Ticket status updated successfully" })
    } catch (error) {
      console.error("Update ticket status error:", error)
      res.status(500).json({ error: "Failed to update ticket status" })
    }
  },
)

// Assign ticket
router.patch(
  "/:id/assign",
  authenticateUser,
  requireAgentOrAdmin,
  validateParams(schemas.idParam),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { assignedTo } = req.body

      const ticketRef = db.collection("tickets").doc(req.params.id)
      const ticketDoc = await ticketRef.get()

      if (!ticketDoc.exists) {
        return res.status(404).json({ error: "Ticket not found" })
      }

      await ticketRef.update({
        assignedTo: assignedTo || null,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      })

      res.json({ message: "Ticket assignment updated successfully" })
    } catch (error) {
      console.error("Assign ticket error:", error)
      res.status(500).json({ error: "Failed to assign ticket" })
    }
  },
)

export { router as ticketRoutes }
