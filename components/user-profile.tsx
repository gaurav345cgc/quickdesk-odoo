"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Camera, Crown, Shield, User as UserIcon, Globe, MessageSquare, Upload, X, LogOut } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { doc, updateDoc, addDoc, collection } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { User, UserRole, TicketCategory } from "@/types"

interface UserProfileProps {
  onNavigate: (view: string) => void
}

interface UpgradeRequest {
  id: string
  userId: string
  userName: string
  userEmail: string
  currentRole: UserRole
  requestedRole: UserRole
  reason: string
  status: "pending" | "approved" | "rejected"
  createdAt: Date
}

const languages = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "de", name: "Deutsch", flag: "🇩🇪" },
  { code: "it", name: "Italiano", flag: "🇮🇹" },
  { code: "pt", name: "Português", flag: "🇵🇹" },
  { code: "ru", name: "Русский", flag: "🇷🇺" },
  { code: "zh", name: "中文", flag: "🇨🇳" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "ar", name: "العربية", flag: "🇸🇦" },
  { code: "hi", name: "हिन्दी", flag: "🇮🇳" },
]

const categories = [
  { value: "technical", label: "Technical Support", icon: "🔧" },
  { value: "billing", label: "Billing & Account", icon: "💳" },
  { value: "general", label: "General Inquiry", icon: "❓" },
  { value: "bug-report", label: "Bug Report", icon: "🐛" },
  { value: "feature-request", label: "Feature Request", icon: "💡" },
  { value: "sales", label: "Sales", icon: "💰" },
]

const roles = [
  { value: "user", label: "User", icon: "👤", color: "bg-gray-500/20 text-gray-400 border-gray-500/30" },
  { value: "agent", label: "Agent", icon: "🛡️", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  { value: "admin", label: "Admin", icon: "👑", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
]

export default function UserProfile({ onNavigate }: UserProfileProps) {
  const { user, logout, updateUserRole } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isUpgradeDialogOpen, setIsUpgradeDialogOpen] = useState(false)
  const [upgradeReason, setUpgradeReason] = useState("")
  const [selectedLanguage, setSelectedLanguage] = useState("en")
  const [selectedCategories, setSelectedCategories] = useState<string[]>(user?.categoriesOfInterest || [])
  const [profileImage, setProfileImage] = useState<string | null>(user?.profileImage || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!user) return null

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result as string
        setProfileImage(result)
        // Save to Firestore
        updateDoc(doc(db, "users", user.id), {
          profileImage: result
        })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveProfile = async () => {
    try {
      await updateDoc(doc(db, "users", user.id), {
        categoriesOfInterest: selectedCategories,
        language: selectedLanguage,
        profileImage: profileImage,
        updatedAt: new Date()
      })
      setIsEditing(false)
    } catch (error) {
      console.error("Error updating profile:", error)
    }
  }

  const handleUpgradeRequest = async () => {
    if (!upgradeReason.trim()) return

    try {
      const currentRoleIndex = roles.findIndex(r => r.value === user.role)
      const nextRole = roles[currentRoleIndex + 1]?.value as UserRole

      if (nextRole) {
        await addDoc(collection(db, "upgradeRequests"), {
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          currentRole: user.role,
          requestedRole: nextRole,
          reason: upgradeReason,
          status: "pending",
          createdAt: new Date()
        })

        setUpgradeReason("")
        setIsUpgradeDialogOpen(false)
      }
    } catch (error) {
      console.error("Error submitting upgrade request:", error)
    }
  }

  const handleFixRole = async () => {
    if (!user) return
    
    try {
      const newRole = await updateUserRole(user.id, user.email)
      console.log("Role updated to:", newRole)
    } catch (error) {
      console.error("Failed to update role:", error)
    }
  }

  const getRoleInfo = (role: UserRole) => {
    return roles.find(r => r.value === role) || roles[0]
  }

  const currentRoleInfo = getRoleInfo(user.role)
  const nextRole = roles[roles.findIndex(r => r.value === user.role) + 1]

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate("dashboard")}
                className="text-gray-400 hover:text-white hover:bg-slate-800 h-8 text-sm"
              >
                <ArrowLeft className="w-3 h-3 mr-1" />
                Back
              </Button>

              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600">
                  <UserIcon className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-white">Profile</h1>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-gray-400 hover:text-white hover:bg-slate-800 h-8 w-8 p-0"
              >
                <LogOut className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <Avatar className="w-20 h-20">
                      <AvatarImage src={profileImage || undefined} />
                      <AvatarFallback className="bg-slate-700 text-white text-xl">
                        {user.name
                          ? user.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                          : user.email?.charAt(0).toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute -bottom-1 -right-1 w-8 h-8 p-0 rounded-full bg-slate-800 border-slate-600"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Camera className="w-3 h-3" />
                      </Button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>

                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-1">{user.name || "User"}</h2>
                    <p className="text-gray-400 text-sm mb-3">{user.email}</p>
                    
                    <div className="flex items-center space-x-3">
                      <Badge className={`${currentRoleInfo.color} border text-xs`}>
                        {currentRoleInfo.icon} {currentRoleInfo.label}
                      </Badge>
                      
                      {/* Temporary Fix Role Button - only show if role doesn't match email */}
                      {((user.email.toLowerCase().includes('admin') && user.role !== 'admin') ||
                        (user.email.toLowerCase().includes('agent') && user.role !== 'agent')) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleFixRole}
                          className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 h-6 text-xs"
                        >
                          Fix Role
                        </Button>
                      )}
                      
                      {nextRole && user.role !== "admin" && (
                        <Dialog open={isUpgradeDialogOpen} onOpenChange={setIsUpgradeDialogOpen}>
                          <DialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20 h-6 text-xs"
                            >
                              <Crown className="w-3 h-3 mr-1" />
                              Upgrade
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-slate-900 border-slate-700">
                            <DialogHeader>
                              <DialogTitle className="text-white">Request Role Upgrade</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label className="text-white text-sm">Current Role</Label>
                                <Badge className={`${currentRoleInfo.color} border mt-1`}>
                                  {currentRoleInfo.icon} {currentRoleInfo.label}
                                </Badge>
                              </div>
                              <div>
                                <Label className="text-white text-sm">Requested Role</Label>
                                <Badge className={`${nextRole.color} border mt-1`}>
                                  {nextRole.icon} {nextRole.label}
                                </Badge>
                              </div>
                              <div>
                                <Label htmlFor="reason" className="text-white text-sm">
                                  Reason for upgrade
                                </Label>
                                <Textarea
                                  id="reason"
                                  value={upgradeReason}
                                  onChange={(e) => setUpgradeReason(e.target.value)}
                                  placeholder="Explain why you need this role upgrade..."
                                  className="bg-slate-800 border-slate-600 text-white mt-1"
                                  rows={4}
                                />
                              </div>
                              <Button
                                onClick={handleUpgradeRequest}
                                disabled={!upgradeReason.trim()}
                                className="w-full bg-blue-600 hover:bg-blue-700"
                              >
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Submit Request
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Profile Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <UserIcon className="w-4 h-4" />
                    Profile Settings
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(!isEditing)}
                    className="border-slate-600 text-gray-300 hover:bg-slate-700 h-8 text-sm"
                  >
                    {isEditing ? "Cancel" : "Edit"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Language Selection */}
                <div>
                  <Label className="text-white text-sm flex items-center gap-2">
                    <Globe className="w-3 h-3" />
                    Language
                  </Label>
                  <Select
                    value={selectedLanguage}
                    onValueChange={setSelectedLanguage}
                    disabled={!isEditing}
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white h-9 mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      {languages.map((lang) => (
                        <SelectItem key={lang.code} value={lang.code}>
                          <span className="flex items-center gap-2">
                            <span>{lang.flag}</span>
                            <span>{lang.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Categories of Interest */}
                <div>
                  <Label className="text-white text-sm">Categories of Interest</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {categories.map((category) => (
                      <Button
                        key={category.value}
                        variant={selectedCategories.includes(category.value) ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          if (isEditing) {
                            setSelectedCategories(prev =>
                              prev.includes(category.value)
                                ? prev.filter(c => c !== category.value)
                                : [...prev, category.value]
                            )
                          }
                        }}
                        disabled={!isEditing}
                        className={`h-8 text-xs ${
                          selectedCategories.includes(category.value)
                            ? "bg-blue-600 hover:bg-blue-700"
                            : "border-slate-600 text-gray-300 hover:bg-slate-700"
                        }`}
                      >
                        <span className="mr-1">{category.icon}</span>
                        {category.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Save Button */}
                {isEditing && (
                  <Button
                    onClick={handleSaveProfile}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    Save Changes
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
} 