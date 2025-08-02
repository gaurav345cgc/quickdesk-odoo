import { Router } from "express"
import * as admin from "firebase-admin"
import { authenticateUser, type AuthenticatedRequest } from "../middleware/auth"

const router = Router()
const bucket = admin.storage().bucket()

// Generate signed upload URL
router.post("/signed-url", authenticateUser, async (req: AuthenticatedRequest, res) => {
  try {
    const { fileName, contentType } = req.body

    if (!fileName || !contentType) {
      return res.status(400).json({ error: "fileName and contentType are required" })
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ]

    if (!allowedTypes.includes(contentType)) {
      return res.status(400).json({ error: "File type not allowed" })
    }

    // Generate unique file path
    const timestamp = Date.now()
    const filePath = `attachments/${req.user!.uid}/${timestamp}_${fileName}`
    const file = bucket.file(filePath)

    // Generate signed URL for upload (valid for 15 minutes)
    const [signedUrl] = await file.getSignedUrl({
      action: "write",
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes
      contentType,
    })

    res.json({
      signedUrl,
      filePath,
      downloadUrl: `gs://${bucket.name}/${filePath}`,
    })
  } catch (error) {
    console.error("Generate signed URL error:", error)
    res.status(500).json({ error: "Failed to generate signed URL" })
  }
})

// Get signed download URL
router.get("/download/:filePath(*)", authenticateUser, async (req: AuthenticatedRequest, res) => {
  try {
    const filePath = req.params.filePath
    const file = bucket.file(filePath)

    // Check if file exists
    const [exists] = await file.exists()
    if (!exists) {
      return res.status(404).json({ error: "File not found" })
    }

    // Generate signed URL for download (valid for 1 hour)
    const [signedUrl] = await file.getSignedUrl({
      action: "read",
      expires: Date.now() + 60 * 60 * 1000, // 1 hour
    })

    res.json({ downloadUrl: signedUrl })
  } catch (error) {
    console.error("Generate download URL error:", error)
    res.status(500).json({ error: "Failed to generate download URL" })
  }
})

export { router as uploadRoutes }
