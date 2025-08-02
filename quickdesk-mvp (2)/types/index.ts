export type UserRole = "user" | "agent" | "admin"
export type TicketStatus = "open" | "in-progress" | "resolved" | "closed"
export type TicketCategory = "technical" | "billing" | "general" | "bug-report"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: Date
  lastLogin?: Date
  profileImage?: string
  categoriesOfInterest?: string[]
  language?: string
  updatedAt?: Date
}

export interface Attachment {
  name: string
  data: string // base64 data
  type: string
}

export interface Ticket {
  id: string
  subject: string
  description: string
  category: TicketCategory
  status: TicketStatus
  priority: "low" | "medium" | "high"
  createdAt: Date
  updatedAt: Date
  userId: string
  assignedTo?: string
  attachments?: Attachment[]
  commentCount: number
  upvotes?: string[] // Array of user IDs who upvoted
  downvotes?: string[] // Array of user IDs who downvoted
}

export interface Comment {
  id: string
  ticketId: string
  userId: string
  userName: string
  userRole: UserRole
  content: string
  createdAt: Date
}

export interface Category {
  id: string
  name: string
  description: string
  color: string
  createdBy: string
  createdAt: Date
}

export type AppView = "landing" | "dashboard" | "create-ticket" | "ticket-detail" | "admin"
