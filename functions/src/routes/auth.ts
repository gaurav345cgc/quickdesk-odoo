import { Router } from "express"
import * as admin from "firebase-admin"
import { authenticateUser, type AuthenticatedRequest } from "../middleware/auth"
import { validateBody } from "../middleware/validation"
import * as Joi from "joi"

const router = Router()

// Register user with role
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  name: Joi.string().min(2).max(100).required(),
  role: Joi.string().valid("user", "agent", "admin").default("user"),
})

router.post("/register", validateBody(registerSchema), async (req, res) => {
  try {
    const { email, password, name, role } = req.body

    // Create user in Firebase Auth
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: name,
    })

    // Set custom claims for role
    await admin.auth().setCustomUserClaims(userRecord.uid, { role })

    // Create user document in Firestore
    await admin.firestore().collection("users").doc(userRecord.uid).set({
      name,
      email,
      role,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLogin: admin.firestore.FieldValue.serverTimestamp(),
      isActive: true,
    })

    res.status(201).json({
      message: "User created successfully",
      uid: userRecord.uid,
      role,
    })
  } catch (error: any) {
    console.error("Registration error:", error)
    res.status(400).json({
      error: "Registration failed",
      message: error.message,
    })
  }
})

// Get current user profile
router.get("/profile", authenticateUser, async (req: AuthenticatedRequest, res) => {
  try {
    const userDoc = await admin.firestore().collection("users").doc(req.user!.uid).get()

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User profile not found" })
    }

    const userData = userDoc.data()
    res.json({
      uid: req.user!.uid,
      email: req.user!.email,
      ...userData,
    })
  } catch (error) {
    console.error("Profile fetch error:", error)
    res.status(500).json({ error: "Failed to fetch profile" })
  }
})

// Update user profile
const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  phone: Joi.string().optional(),
  department: Joi.string().optional(),
})

router.patch(
  "/profile",
  authenticateUser,
  validateBody(updateProfileSchema),
  async (req: AuthenticatedRequest, res) => {
    try {
      await admin
        .firestore()
        .collection("users")
        .doc(req.user!.uid)
        .update({
          ...req.body,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        })

      res.json({ message: "Profile updated successfully" })
    } catch (error) {
      console.error("Profile update error:", error)
      res.status(500).json({ error: "Failed to update profile" })
    }
  },
)

export { router as authRoutes }
