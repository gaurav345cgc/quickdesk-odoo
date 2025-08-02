"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ArrowLeft, Crown, Shield, User, CheckCircle, XCircle, Clock, MessageSquare } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { collection, query, onSnapshot, updateDoc, doc, deleteDoc } from "firebase/firestore"
import { db } from "@/lib/firebase"
import type { UserRole } from "@/types"
import { Label } from "@/components/ui/label"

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

interface UpgradeRequestsProps {
  onNavigate: (view: string) => void
}

const roles = [
  { value: "user", label: "User", icon: "👤", color: "bg-gray-500/20 text-gray-400 border-gray-500/30" },
  { value: "agent", label: "Agent", icon: "🛡️", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  { value: "admin", label: "Admin", icon: "👑", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
]

export default function UpgradeRequests({ onNavigate }: UpgradeRequestsProps) {
  const { user } = useAuth()
  const [requests, setRequests] = useState<UpgradeRequest[]>([])
  const [selectedRequest, setSelectedRequest] = useState<UpgradeRequest | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  useEffect(() => {
    const requestsQuery = query(collection(db, "upgradeRequests"))

    const unsubscribe = onSnapshot(requestsQuery, (snapshot) => {
      const requestData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      })) as UpgradeRequest[]
      setRequests(requestData)
    })

    return () => unsubscribe()
  }, [])

  const handleApprove = async (request: UpgradeRequest) => {
    try {
      // Update user role
      await updateDoc(doc(db, "users", request.userId), {
        role: request.requestedRole,
        updatedAt: new Date()
      })

      // Update request status
      await updateDoc(doc(db, "upgradeRequests", request.id), {
        status: "approved",
        updatedAt: new Date()
      })
    } catch (error) {
      console.error("Error approving request:", error)
    }
  }

  const handleReject = async (request: UpgradeRequest) => {
    try {
      await updateDoc(doc(db, "upgradeRequests", request.id), {
        status: "rejected",
        updatedAt: new Date()
      })
    } catch (error) {
      console.error("Error rejecting request:", error)
    }
  }

  const handleDelete = async (requestId: string) => {
    try {
      await deleteDoc(doc(db, "upgradeRequests", requestId))
    } catch (error) {
      console.error("Error deleting request:", error)
    }
  }

  const getRoleInfo = (role: UserRole) => {
    return roles.find(r => r.value === role) || roles[0]
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "approved":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "rejected":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const pendingRequests = requests.filter(r => r.status === "pending")
  const processedRequests = requests.filter(r => r.status !== "pending")

  if (!user || user.role !== "admin") return null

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
                onClick={() => onNavigate("admin")}
                className="text-gray-400 hover:text-white hover:bg-slate-800 h-8 text-sm"
              >
                <ArrowLeft className="w-3 h-3 mr-1" />
                Back
              </Button>

              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600">
                  <Crown className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-white">Upgrade Requests</h1>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Pending Requests */}
          {pendingRequests.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Pending Requests ({pendingRequests.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {pendingRequests.map((request, index) => (
                    <motion.div
                      key={request.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg hover:bg-slate-700/70 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarFallback className="bg-slate-600 text-white text-sm">
                            {request.userName
                              ? request.userName
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                              : "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-white text-sm">{request.userName}</p>
                          <p className="text-xs text-gray-400">{request.userEmail}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge className={`${getRoleInfo(request.currentRole).color} border text-xs`}>
                              {getRoleInfo(request.currentRole).icon} {getRoleInfo(request.currentRole).label}
                            </Badge>
                            <span className="text-gray-400 text-xs">→</span>
                            <Badge className={`${getRoleInfo(request.requestedRole).color} border text-xs`}>
                              {getRoleInfo(request.requestedRole).icon} {getRoleInfo(request.requestedRole).label}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Dialog open={isDetailOpen && selectedRequest?.id === request.id} onOpenChange={(open) => {
                          setIsDetailOpen(open)
                          if (open) setSelectedRequest(request)
                        }}>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-slate-600 text-gray-300 hover:bg-slate-700 h-8 text-xs"
                            >
                              <MessageSquare className="w-3 h-3 mr-1" />
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-slate-900 border-slate-700">
                            <DialogHeader>
                              <DialogTitle className="text-white">Upgrade Request Details</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label className="text-white text-sm">User</Label>
                                <p className="text-white font-medium">{request.userName}</p>
                                <p className="text-gray-400 text-sm">{request.userEmail}</p>
                              </div>
                              <div>
                                <Label className="text-white text-sm">Role Change</Label>
                                <div className="flex items-center space-x-2 mt-1">
                                  <Badge className={`${getRoleInfo(request.currentRole).color} border`}>
                                    {getRoleInfo(request.currentRole).icon} {getRoleInfo(request.currentRole).label}
                                  </Badge>
                                  <span className="text-gray-400">→</span>
                                  <Badge className={`${getRoleInfo(request.requestedRole).color} border`}>
                                    {getRoleInfo(request.requestedRole).icon} {getRoleInfo(request.requestedRole).label}
                                  </Badge>
                                </div>
                              </div>
                              <div>
                                <Label className="text-white text-sm">Reason</Label>
                                <p className="text-gray-300 text-sm mt-1 bg-slate-800 p-3 rounded">
                                  {request.reason}
                                </p>
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  onClick={() => handleApprove(request)}
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Approve
                                </Button>
                                <Button
                                  onClick={() => handleReject(request)}
                                  variant="outline"
                                  className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/20"
                                >
                                  <XCircle className="w-4 h-4 mr-2" />
                                  Reject
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        <Button
                          onClick={() => handleApprove(request)}
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 h-8 text-xs"
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Approve
                        </Button>
                        <Button
                          onClick={() => handleReject(request)}
                          variant="outline"
                          size="sm"
                          className="border-red-500/30 text-red-400 hover:bg-red-500/20 h-8 text-xs"
                        >
                          <XCircle className="w-3 h-3 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Processed Requests */}
          {processedRequests.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    Processed Requests ({processedRequests.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {processedRequests.map((request, index) => (
                    <motion.div
                      key={request.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-slate-600 text-white text-xs">
                            {request.userName
                              ? request.userName
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                              : "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-white text-sm">{request.userName}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge className={`${getRoleInfo(request.currentRole).color} border text-xs`}>
                              {getRoleInfo(request.currentRole).icon} {getRoleInfo(request.currentRole).label}
                            </Badge>
                            <span className="text-gray-400 text-xs">→</span>
                            <Badge className={`${getRoleInfo(request.requestedRole).color} border text-xs`}>
                              {getRoleInfo(request.requestedRole).icon} {getRoleInfo(request.requestedRole).label}
                            </Badge>
                            <Badge className={`${getStatusColor(request.status)} border text-xs`}>
                              {request.status}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <Button
                        onClick={() => handleDelete(request.id)}
                        variant="ghost"
                        size="sm"
                        className="text-gray-400 hover:text-red-400 h-6 w-6 p-0"
                      >
                        <XCircle className="w-3 h-3" />
                      </Button>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {requests.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="p-8 text-center">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-white font-medium mb-2">No Upgrade Requests</h3>
                  <p className="text-gray-400 text-sm">No users have requested role upgrades yet.</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
} 