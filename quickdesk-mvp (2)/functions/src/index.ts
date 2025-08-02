import * as functions from "firebase-functions"
import * as admin from "firebase-admin"
import * as express from "express"
import * as cors from "cors"

// Initialize Firebase Admin
admin.initializeApp()

// Import route handlers
import { authRoutes } from "./routes/auth"
import { ticketRoutes } from "./routes/tickets"
import { commentRoutes } from "./routes/comments"
import { categoryRoutes } from "./routes/categories"
import { userRoutes } from "./routes/users"
import { uploadRoutes } from "./routes/upload"

// Import triggers
import { emailTriggers } from "./triggers/email"
import { userTriggers } from "./triggers/user"

// Create Express app
const app = express()

// Configure CORS to allow all origins
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  credentials: true
}))

// Handle preflight requests
app.options("*", cors())

app.use(express.json())

// Mount routes
app.use("/auth", authRoutes)
app.use("/tickets", ticketRoutes)
app.use("/comments", commentRoutes)
app.use("/categories", categoryRoutes)
app.use("/users", userRoutes)
app.use("/upload", uploadRoutes)

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() })
})

// Export HTTP functions
export const api = functions.https.onRequest(app)

// Export triggers
export const onTicketCreated = emailTriggers.onTicketCreated
export const onTicketStatusChanged = emailTriggers.onTicketStatusChanged
export const onCommentAdded = emailTriggers.onCommentAdded
export const onUserCreated = userTriggers.onUserCreated
