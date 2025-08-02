import type { Request, Response, NextFunction } from "express"
import * as admin from "firebase-admin"

export interface AuthenticatedRequest extends Request {
  user?: admin.auth.DecodedIdToken
  userRole?: string
}

export const authenticateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized: No token provided" })
    }

    const token = authHeader.split("Bearer ")[1]
    const decodedToken = await admin.auth().verifyIdToken(token)

    req.user = decodedToken
    req.userRole = decodedToken.role || "user"

    next()
  } catch (error) {
    console.error("Authentication error:", error)
    return res.status(401).json({ error: "Unauthorized: Invalid token" })
  }
}

export const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      return res.status(403).json({
        error: "Forbidden: Insufficient permissions",
        required: roles,
        current: req.userRole,
      })
    }
    next()
  }
}

export const requireAdmin = requireRole(["admin"])
export const requireAgentOrAdmin = requireRole(["agent", "admin"])
