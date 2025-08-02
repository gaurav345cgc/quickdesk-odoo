import * as admin from "firebase-admin"

// Initialize Firebase Admin (run this script locally)
admin.initializeApp({
  credential: admin.credential.applicationDefault(),
})

const db = admin.firestore()

async function seedCategories() {
  const categories = [
    {
      name: "Technical Support",
      description: "Hardware, software, and technical issues",
      color: "#3B82F6",
      isActive: true,
    },
    {
      name: "Billing & Account",
      description: "Billing questions, account management",
      color: "#10B981",
      isActive: true,
    },
    {
      name: "General Inquiry",
      description: "General questions and information requests",
      color: "#8B5CF6",
      isActive: true,
    },
    {
      name: "Bug Report",
      description: "Report bugs and issues with the platform",
      color: "#EF4444",
      isActive: true,
    },
    {
      name: "Feature Request",
      description: "Request new features or improvements",
      color: "#F59E0B",
      isActive: true,
    },
  ]

  for (const category of categories) {
    await db.collection("categories").add({
      ...category,
      createdBy: "system",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    })
  }

  console.log("Categories seeded successfully")
}

async function createAdminUser() {
  try {
    // Create admin user
    const adminUser = await admin.auth().createUser({
      email: "admin@quickdesk.com",
      password: "admin123",
      displayName: "System Administrator",
    })

    // Set admin role
    await admin.auth().setCustomUserClaims(adminUser.uid, { role: "admin" })

    // Create user document
    await db.collection("users").doc(adminUser.uid).set({
      name: "System Administrator",
      email: "admin@quickdesk.com",
      role: "admin",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      isActive: true,
    })

    console.log("Admin user created:", adminUser.uid)
  } catch (error) {
    console.error("Error creating admin user:", error)
  }
}

// Run seed functions
async function seed() {
  try {
    await seedCategories()
    await createAdminUser()
    console.log("Seeding completed successfully")
    process.exit(0)
  } catch (error) {
    console.error("Seeding error:", error)
    process.exit(1)
  }
}

seed()
