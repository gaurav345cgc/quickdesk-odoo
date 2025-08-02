import { Router } from "express"
import * as admin from "firebase-admin"
import { authenticateUser, requireAdmin, type AuthenticatedRequest } from "../middleware/auth"
import { validateBody, validateParams, schemas } from "../middleware/validation"

const router = Router()
const db = admin.firestore()

// Get all users (admin only)
router.get("/", authenticateUser, requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const { role, limit = "50", offset = "0" } = req.query

    let query = db.collection("users").orderBy("createdAt", "desc")

    if (role) {
      query = query.where("role", "==", role)
    }

    const snapshot = await query
      .limit(Number.parseInt(limit as string))
      .offset(Number.parseInt(offset as string))
      .get()

    const users = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ users, total: users.length })
  } catch (error) {
    console.error("Fetch users error:", error)
    res.status(500).json({ error: "Failed to fetch users" })
  }
})

// Get user by ID (admin only)
router.get(
  "/:id",
  authenticateUser,
  requireAdmin,
  validateParams(schemas.idParam),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userDoc = await db.collection("users").doc(req.params.id).get()

      if (!userDoc.exists) {
        return res.status(404).json({ error: "User not found" })
      }

      res.json({
        id: userDoc.id,
        ...userDoc.data(),
      })
    } catch (error) {
      console.error("Fetch user error:", error)
      res.status(500).json({ error: "Failed to fetch user" })
    }
  },
)

// Update user role (admin only)
router.patch(
  "/:id/role",
  authenticateUser,
  requireAdmin,
  validateParams(schemas.idParam),
  validateBody(schemas.userRoleUpdate),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { role } = req.body
      const userId = req.params.id

      // Update custom claims in Firebase Auth
      await admin.auth().setCustomUserClaims(userId, { role })

      // Update role in Firestore
      await db.collection("users").doc(userId).update({
        role,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      })

      res.json({ message: "User role updated successfully" })
    } catch (error) {
      console.error("Update user role error:", error)
      res.status(500).json({ error: "Failed to update user role" })
    }
  },
)

// Deactivate user (admin only)
router.patch(
  "/:id/deactivate",
  authenticateUser,
  requireAdmin,
  validateParams(schemas.idParam),
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.params.id

      // Disable user in Firebase Auth
      await admin.auth().updateUser(userId, { disabled: true })

      // Update status in Firestore
      await db.collection("users").doc(userId).update({
        isActive: false,
        deactivatedAt: admin.firestore.FieldValue.serverTimestamp(),
      })

      res.json({ message: "User deactivated successfully" })
    } catch (error) {
      console.error("Deactivate user error:", error)
      res.status(500).json({ error: "Failed to deactivate user" })
    }
  },
)

export { router as userRoutes }
