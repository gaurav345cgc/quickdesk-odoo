import * as functions from "firebase-functions"

// Trigger: User created - update last login
export const onUserCreated = functions.auth.user().onCreate(async (user) => {
  try {
    // This is handled in the registration endpoint
    // But we can add additional logic here if needed
    console.log("New user created:", user.uid, user.email)
  } catch (error) {
    console.error("User created trigger error:", error)
  }
})

export const userTriggers = {
  onUserCreated,
}
