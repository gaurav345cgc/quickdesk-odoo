import * as functions from "firebase-functions"
import * as admin from "firebase-admin"
import * as sgMail from "@sendgrid/mail"

// Initialize SendGrid
const SENDGRID_API_KEY = functions.config().sendgrid?.api_key
if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY)
}

const FROM_EMAIL = "noreply@quickdesk.com"

// Email templates
const emailTemplates = {
  ticketCreated: (ticketData: any, userData: any) => ({
    subject: `Ticket Created: ${ticketData.subject}`,
    html: `
      <h2>New Support Ticket Created</h2>
      <p>Hello ${userData.name},</p>
      <p>Your support ticket has been created successfully.</p>
      <div style="background: #f5f5f5; padding: 15px; margin: 15px 0; border-radius: 5px;">
        <h3>${ticketData.subject}</h3>
        <p><strong>Category:</strong> ${ticketData.category}</p>
        <p><strong>Priority:</strong> ${ticketData.priority}</p>
        <p><strong>Status:</strong> ${ticketData.status}</p>
        <p><strong>Description:</strong></p>
        <p>${ticketData.description}</p>
      </div>
      <p>We'll get back to you as soon as possible.</p>
      <p>Best regards,<br>QuickDesk Support Team</p>
    `,
  }),

  statusChanged: (ticketData: any, userData: any, oldStatus: string) => ({
    subject: `Ticket Status Updated: ${ticketData.subject}`,
    html: `
      <h2>Ticket Status Updated</h2>
      <p>Hello ${userData.name},</p>
      <p>Your support ticket status has been updated.</p>
      <div style="background: #f5f5f5; padding: 15px; margin: 15px 0; border-radius: 5px;">
        <h3>${ticketData.subject}</h3>
        <p><strong>Status:</strong> ${oldStatus} → ${ticketData.status}</p>
      </div>
      <p>Best regards,<br>QuickDesk Support Team</p>
    `,
  }),

  commentAdded: (ticketData: any, userData: any, commentData: any) => ({
    subject: `New Reply: ${ticketData.subject}`,
    html: `
      <h2>New Reply on Your Ticket</h2>
      <p>Hello ${userData.name},</p>
      <p>A new reply has been added to your support ticket.</p>
      <div style="background: #f5f5f5; padding: 15px; margin: 15px 0; border-radius: 5px;">
        <h3>${ticketData.subject}</h3>
        <p><strong>Reply from:</strong> ${commentData.userName} (${commentData.userRole})</p>
        <p><strong>Message:</strong></p>
        <p>${commentData.content}</p>
      </div>
      <p>Best regards,<br>QuickDesk Support Team</p>
    `,
  }),
}

// Send email helper
const sendEmail = async (to: string, template: any) => {
  if (!SENDGRID_API_KEY) {
    console.log("SendGrid not configured, email would be sent to:", to)
    console.log("Subject:", template.subject)
    return
  }

  try {
    await sgMail.send({
      to,
      from: FROM_EMAIL,
      subject: template.subject,
      html: template.html,
    })
    console.log("Email sent successfully to:", to)
  } catch (error) {
    console.error("Email send error:", error)
  }
}

// Trigger: Ticket created
export const onTicketCreated = functions.firestore
  .document("tickets/{ticketId}")
  .onCreate(async (snapshot, context) => {
    try {
      const ticketData = snapshot.data()

      // Get user data
      const userDoc = await admin.firestore().collection("users").doc(ticketData.userId).get()

      if (!userDoc.exists) return

      const userData = userDoc.data()!
      const template = emailTemplates.ticketCreated(ticketData, userData)

      await sendEmail(userData.email, template)
    } catch (error) {
      console.error("Ticket created email error:", error)
    }
  })

// Trigger: Ticket status changed
export const onTicketStatusChanged = functions.firestore
  .document("tickets/{ticketId}")
  .onUpdate(async (change, context) => {
    try {
      const beforeData = change.before.data()
      const afterData = change.after.data()

      // Only send email if status actually changed
      if (beforeData.status === afterData.status) return

      // Get user data
      const userDoc = await admin.firestore().collection("users").doc(afterData.userId).get()

      if (!userDoc.exists) return

      const userData = userDoc.data()!
      const template = emailTemplates.statusChanged(afterData, userData, beforeData.status)

      await sendEmail(userData.email, template)
    } catch (error) {
      console.error("Ticket status changed email error:", error)
    }
  })

// Trigger: Comment added
export const onCommentAdded = functions.firestore
  .document("comments/{commentId}")
  .onCreate(async (snapshot, context) => {
    try {
      const commentData = snapshot.data()

      // Get ticket data
      const ticketDoc = await admin.firestore().collection("tickets").doc(commentData.ticketId).get()

      if (!ticketDoc.exists) return

      const ticketData = ticketDoc.data()!

      // Get ticket owner data
      const userDoc = await admin.firestore().collection("users").doc(ticketData.userId).get()

      if (!userDoc.exists) return

      const userData = userDoc.data()!

      // Don't send email if the comment is from the ticket owner
      if (commentData.userId === ticketData.userId) return

      const template = emailTemplates.commentAdded(ticketData, userData, commentData)

      await sendEmail(userData.email, template)
    } catch (error) {
      console.error("Comment added email error:", error)
    }
  })

export const emailTriggers = {
  onTicketCreated,
  onTicketStatusChanged,
  onCommentAdded,
}
