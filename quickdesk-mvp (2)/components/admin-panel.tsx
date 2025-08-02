"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Users, Plus, Trash2, Search, LogOut, Shield, UserCheck, Tag, Crown } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { collection, query, onSnapshot, addDoc, deleteDoc, doc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { User, UserRole, Category } from "@/types"
import UpgradeRequests from "./upgrade-requests"

interface AdminPanelProps {
  onNavigate: (view: string) => void
}

interface SystemUser extends User {
  status: "active" | "inactive"
}

export default function AdminPanel({ onNavigate }: AdminPanelProps) {
  const { user, logout } = useAuth()
  const [users, setUsers] = useState<SystemUser[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all")
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState("")
  const [newCategoryDescription, setNewCategoryDescription] = useState("")
  const [newCategoryColor, setNewCategoryColor] = useState("blue")

  // Load users and categories
  useEffect(() => {
    const usersQuery = query(collection(db, "users"))
    const categoriesQuery = query(collection(db, "categories"))

    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
      const userData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        lastLogin: doc.data().lastLogin?.toDate(),
        status: "active" as const,
      })) as SystemUser[]
      setUsers(userData)
    })

    const unsubscribeCategories = onSnapshot(categoriesQuery, (snapshot) => {
      const categoryData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      })) as Category[]
      setCategories(categoryData)
    })

    return () => {
      unsubscribeUsers()
      unsubscribeCategories()
    }
  }, [])

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === "all" || u.role === roleFilter
    return matchesSearch && matchesRole
  })

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !newCategoryName.trim()) return

    try {
      await addDoc(collection(db, "categories"), {
        name: newCategoryName.trim(),
        description: newCategoryDescription.trim(),
        color: newCategoryColor,
        createdBy: user.id,
        createdAt: new Date(),
      })

      setNewCategoryName("")
      setNewCategoryDescription("")
      setNewCategoryColor("blue")
      setIsAddCategoryOpen(false)
    } catch (error) {
      console.error("Error adding category:", error)
    }
  }

  const handleDeleteCategory = async (categoryId: string) => {
    try {
      await deleteDoc(doc(db, "categories", categoryId))
    } catch (error) {
      console.error("Error deleting category:", error)
    }
  }

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30"
      case "agent":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "user":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getCategoryColor = (color: string) => {
    switch (color) {
      case "blue":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "green":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "purple":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30"
      case "red":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const stats = {
    totalUsers: users.length,
    activeUsers: users.filter((u) => u.status === "active").length,
    totalAgents: users.filter((u) => u.role === "agent").length,
    totalCategories: categories.length,
  }

  if (!user || user.role !== "admin") return null

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Compact Header */}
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
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600">
                  <Shield className="w-4 h-4 text-white" />
                </div>  
                <div>
                  <h1 className="text-lg font-bold text-white">Admin Panel</h1>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Avatar className="w-7 h-7">
                <AvatarFallback className="bg-slate-700 text-white text-xs">
                  {user.name
                    ? user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                    : user.email?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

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
        {/* Compact Stats Cards */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { label: "Users", value: stats.totalUsers, icon: Users, color: "text-blue-400" },
            { label: "Active", value: stats.activeUsers, icon: UserCheck, color: "text-green-400" },
            { label: "Agents", value: stats.totalAgents, icon: Shield, color: "text-purple-400" },
            { label: "Categories", value: stats.totalCategories, icon: Tag, color: "text-yellow-400" },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">{stat.label}</p>
                      <p className="text-lg font-bold text-white">{stat.value}</p>
                    </div>
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Tabs defaultValue="users" className="space-y-4">
          <TabsList className="bg-slate-800 border-slate-700 h-9">
            <TabsTrigger value="users" className="data-[state=active]:bg-slate-700 text-sm">
              Users
            </TabsTrigger>
            <TabsTrigger value="categories" className="data-[state=active]:bg-slate-700 text-sm">
              Categories
            </TabsTrigger>
            <TabsTrigger value="upgrades" className="data-[state=active]:bg-slate-700 text-sm">
              Upgrades
            </TabsTrigger>
            <TabsTrigger value="upgrade-requests" className="data-[state=active]:bg-slate-700 text-sm">
              Upgrade Requests
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            {/* User Management */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2 text-lg">
                    <Users className="w-4 h-4" />
                    User Management
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Compact Filters */}
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                    <Input
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 bg-slate-700 border-slate-600 text-white h-8 text-sm"
                    />
                  </div>
                  <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value as UserRole | "all")}>
                    <SelectTrigger className="w-32 bg-slate-700 border-slate-600 text-white h-8 text-sm">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="user">Users</SelectItem>
                      <SelectItem value="agent">Agents</SelectItem>
                      <SelectItem value="admin">Admins</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Compact Users List */}
                <div className="space-y-1">
                  {filteredUsers.map((user, index) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.02 }}
                      className="flex items-center justify-between p-3 bg-slate-700/50 rounded hover:bg-slate-700/70 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-slate-600 text-white text-xs">
                            {user.name
                              ? user.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                              : user.email?.charAt(0).toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-white text-sm">{user.name || "Unknown User"}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Badge className={`${getRoleColor(user.role)} border text-xs`}>{user.role}</Badge>
                        <div className="text-xs text-gray-400">
                          {user.lastLogin ? user.lastLogin.toLocaleDateString() : "Never"}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories" className="space-y-4">
            {/* Category Management */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2 text-lg">
                    <Tag className="w-4 h-4" />
                    Categories
                  </CardTitle>
                  <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-green-600 hover:bg-green-700 h-8 text-sm">
                        <Plus className="w-3 h-3 mr-1" />
                        Add
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-slate-900 border-slate-700">
                      <DialogHeader>
                        <DialogTitle className="text-white">Add Category</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleAddCategory} className="space-y-3">
                        <div>
                          <Label htmlFor="category-name" className="text-white text-sm">
                            Name
                          </Label>
                          <Input
                            id="category-name"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            className="bg-slate-800 border-slate-600 text-white h-9"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="category-description" className="text-white text-sm">
                            Description
                          </Label>
                          <Input
                            id="category-description"
                            value={newCategoryDescription}
                            onChange={(e) => setNewCategoryDescription(e.target.value)}
                            className="bg-slate-800 border-slate-600 text-white h-9"
                          />
                        </div>
                        <div>
                          <Label className="text-white text-sm">Color</Label>
                          <Select value={newCategoryColor} onValueChange={setNewCategoryColor}>
                            <SelectTrigger className="bg-slate-800 border-slate-600 text-white h-9">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-600">
                              <SelectItem value="blue">Blue</SelectItem>
                              <SelectItem value="green">Green</SelectItem>
                              <SelectItem value="purple">Purple</SelectItem>
                              <SelectItem value="red">Red</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 h-9">
                          Create Category
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {categories.map((category, index) => (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <Card className="bg-slate-700/50 border-slate-600 hover:bg-slate-700/70 transition-colors">
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full bg-${category.color}-500`} />
                              <h3 className="font-medium text-white text-sm">{category.name}</h3>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteCategory(category.id)}
                              className="text-gray-400 hover:text-red-400 h-6 w-6 p-0"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                          <p className="text-xs text-gray-400 mb-2">{category.description}</p>
                          <Badge className={`${getCategoryColor(category.color)} border text-xs`}>Active</Badge>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upgrades" className="space-y-4">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2 text-lg">
                  <Crown className="w-4 h-4" />
                  Upgrade Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => onNavigate("upgrade-requests")}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  View Upgrade Requests
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upgrade-requests" className="space-y-4">
            {/* Upgrade Requests content */}
            <UpgradeRequests onNavigate={onNavigate} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
