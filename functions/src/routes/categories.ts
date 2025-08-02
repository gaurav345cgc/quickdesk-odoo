import { Router } from "express"
import * as admin from "firebase-admin"
import { authenticateUser, requireAdmin, type AuthenticatedRequest } from "../middleware/auth"
import { validateBody, validateParams, schemas } from "../middleware/validation"

const router = Router()
const db = admin.firestore()

// Get all categories (public)
router.get("/", async (req, res) => {
  try {
    const snapshot = await db.collection("categories").where("isActive", "==", true).orderBy("name", "asc").get()

    const categories = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    res.json({ categories })
  } catch (error) {
    console.error("Fetch categories error:", error)
    res.status(500).json({ error: "Failed to fetch categories" })
  }
})

// Create category (admin only)
router.post(
  "/",
  authenticateUser,
  requireAdmin,
  validateBody(schemas.categoryCreate),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { name, description, color } = req.body

      // Check if category already exists
      const existingSnapshot = await db.collection("categories").where("name", "==", name).limit(1).get()

      if (!existingSnapshot.empty) {
        return res.status(400).json({ error: "Category already exists" })
      }

      const categoryData = {
        name,
        description: description || "",
        color: color || "#3B82F6",
        createdBy: req.user!.uid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        isActive: true,
      }

      const categoryRef = await db.collection("categories").add(categoryData)

      res.status(201).json({
        message: "Category created successfully",
        categoryId: categoryRef.id,
      })
    } catch (error) {
      console.error("Create category error:", error)
      res.status(500).json({ error: "Failed to create category" })
    }
  },
)

// Update category (admin only)
router.patch(
  "/:id",
  authenticateUser,
  requireAdmin,
  validateParams(schemas.idParam),
  validateBody(schemas.categoryCreate),
  async (req: AuthenticatedRequest, res) => {
    try {
      const categoryRef = db.collection("categories").doc(req.params.id)
      const categoryDoc = await categoryRef.get()

      if (!categoryDoc.exists) {
        return res.status(404).json({ error: "Category not found" })
      }

      await categoryRef.update({
        ...req.body,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      })

      res.json({ message: "Category updated successfully" })
    } catch (error) {
      console.error("Update category error:", error)
      res.status(500).json({ error: "Failed to update category" })
    }
  },
)

// Delete category (admin only)
router.delete(
  "/:id",
  authenticateUser,
  requireAdmin,
  validateParams(schemas.idParam),
  async (req: AuthenticatedRequest, res) => {
    try {
      const categoryRef = db.collection("categories").doc(req.params.id)
      const categoryDoc = await categoryRef.get()

      if (!categoryDoc.exists) {
        return res.status(404).json({ error: "Category not found" })
      }

      // Soft delete - mark as inactive
      await categoryRef.update({
        isActive: false,
        deletedAt: admin.firestore.FieldValue.serverTimestamp(),
      })

      res.json({ message: "Category deleted successfully" })
    } catch (error) {
      console.error("Delete category error:", error)
      res.status(500).json({ error: "Failed to delete category" })
    }
  },
)

export { router as categoryRoutes }
