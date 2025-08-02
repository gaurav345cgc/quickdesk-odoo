"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ArrowLeft, Send, Clock, MessageSquare, Paperclip, LogOut, Calendar, Tag, AlertCircle } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useTickets } from "@/hooks/useTickets"
import { useComments } from "@/hooks/useComments"
import type { Ticket, TicketStatus } from "@/types"

interface TicketDetailProps {
  ticket: Ticket
  onNavigate: (view: string) => void
}

export default function TicketDetail({ ticket, onNavigate }: TicketDetailProps) {
  const { user, logout, loading } = useAuth()
  const { updateTicketStatus } = useTickets(user)
  const { comments, addComment } = useComments(ticket.id)
  const [newReply, setNewReply] = useState("")
  const [ticketStatus, setTicketStatus] = useState<TicketStatus>(ticket.status)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const canReply = user && (user.role === "agent" || user.role === "admin" || user.id === ticket.userId)
  const canUpdateStatus = user && (user.role === "agent" || user.role === "admin")

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newReply.trim() || !user) return

    setIsSubmitting(true)

    try {
      await addComment(ticket.id, newReply.trim(), user)
      setNewReply("")
    } catch (error) {
      console.error("Error adding comment:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStatusChange = async (newStatus: TicketStatus) => {
    try {
      await updateTicketStatus(ticket.id, newStatus)
      setTicketStatus(newStatus)
    } catch (error) {
      console.error("Error updating status:", error)
    }
  }

  const getStatusColor = (status: TicketStatus) => {
    switch (status) {
      case "open":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      case "in-progress":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "resolved":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "closed":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30"
      case "agent":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "user":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  if (!user || loading) return null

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
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600">
                  <MessageSquare className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-white">#{ticket.id.slice(-6)}</h1>
                  <p className="text-xs text-gray-400 truncate max-w-48">{ticket.subject}</p>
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
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-4">
            {/* Compact Ticket Header */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="text-white text-lg">{ticket.subject}</CardTitle>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={`${getStatusColor(ticketStatus)} border text-xs`}>
                        {ticketStatus.replace("-", " ")}
                      </Badge>
                      <Badge variant="outline" className="border-slate-600 text-gray-400 text-xs">
                        {ticket.category}
                      </Badge>
                      <Badge variant="outline" className="border-slate-600 text-gray-400 text-xs">
                        {ticket.priority} priority
                      </Badge>
                    </div>
                  </div>

                  {canUpdateStatus && (
                    <Select value={ticketStatus} onValueChange={handleStatusChange}>
                      <SelectTrigger className="w-32 bg-slate-700 border-slate-600 text-white h-8 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-gray-300 leading-relaxed text-sm break-words whitespace-pre-wrap">{ticket.description}</p>

                {ticket.attachments && ticket.attachments.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-700">
                    <h4 className="text-white font-medium mb-2 flex items-center gap-2 text-sm">
                      <Paperclip className="w-3 h-3" />
                      Attachments
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {ticket.attachments.map((attachment, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Badge 
                            variant="outline" 
                            className="border-slate-600 text-gray-400 text-xs cursor-pointer hover:bg-slate-700"
                            onClick={() => {
                              // Create a download link for the base64 data
                              const link = document.createElement('a')
                              link.href = attachment.data
                              link.download = attachment.name
                              link.click()
                            }}
                          >
                            {attachment.name}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Compact Conversation */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-white flex items-center gap-2 text-lg">
                  <MessageSquare className="w-4 h-4" />
                  Conversation ({comments.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {comments.length === 0 ? (
                  <div className="text-center py-6">
                    <MessageSquare className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">No replies yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {comments.map((comment, index) => {
                      // Check if this comment is from the current user
                      const isCurrentUser = comment.userId === user.id
                      
                      return (
                        <motion.div
                          key={comment.id}
                          initial={{ opacity: 0, x: isCurrentUser ? 20 : -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
                        >
                          <div className={`max-w-[80%] ${isCurrentUser ? "order-2" : "order-1"}`}>
                            {/* Show user info only for other users (not current user) */}
                            {!isCurrentUser && (
                              <div className="flex items-center gap-2 mb-1">
                                                            <Avatar className="w-5 h-5">
                              <AvatarFallback className="bg-slate-700 text-white text-xs">
                                {comment.userName
                                  ? comment.userName
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")
                                  : "U"}
                              </AvatarFallback>
                            </Avatar>
                                <span className="text-xs font-medium text-white">{comment.userName}</span>
                                <Badge className={`${getRoleColor(comment.userRole)} border text-xs px-1 py-0`}>
                                  {comment.userRole}
                                </Badge>
                                <span className="text-xs text-gray-500">{comment.createdAt.toLocaleString()}</span>
                              </div>
                            )}
                            
                            {/* Message bubble */}
                            <div
                              className={`p-3 rounded-lg text-sm ${
                                isCurrentUser
                                  ? "bg-blue-600 text-white" // Current user (right side, blue)
                                  : "bg-slate-700 text-gray-200" // Other users (left side, gray)
                              }`}
                            >
                              <p className="leading-relaxed break-words whitespace-pre-wrap">{comment.content}</p>
                            </div>
                            
                            {/* Show timestamp for current user messages */}
                            {isCurrentUser && (
                              <div className="text-right mt-1">
                                <span className="text-xs text-gray-500">{comment.createdAt.toLocaleString()}</span>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                )}

                {/* Compact Reply Form */}
                {canReply && (
                  <div className="pt-3 border-t border-slate-700">
                    <form onSubmit={handleReplySubmit} className="space-y-3">
                      <Textarea
                        value={newReply}
                        onChange={(e) => setNewReply(e.target.value)}
                        placeholder="Type your reply..."
                        rows={3}
                        className="bg-slate-700 border-slate-600 text-white placeholder:text-gray-400 resize-none text-sm"
                        disabled={isSubmitting}
                      />
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          disabled={!newReply.trim() || isSubmitting}
                          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 h-8 text-sm"
                        >
                          {isSubmitting ? (
                            <>
                              <Clock className="w-3 h-3 mr-2 animate-spin" />
                              Sending...
                            </>
                          ) : (
                            <>
                              <Send className="w-3 h-3 mr-2" />
                              Send Reply
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Compact Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* Ticket Info */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-white text-sm">Ticket Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <div>
                      <p className="text-gray-400">Created</p>
                      <p className="text-white">{ticket.createdAt.toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <div>
                      <p className="text-gray-400">Updated</p>
                      <p className="text-white">{ticket.updatedAt.toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <Tag className="w-3 h-3 text-gray-400" />
                    <div>
                      <p className="text-gray-400">Category</p>
                      <p className="text-white capitalize">{ticket.category.replace("-", " ")}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <AlertCircle className="w-3 h-3 text-gray-400" />
                    <div>
                      <p className="text-gray-400">Priority</p>
                      <p className="text-white capitalize">{ticket.priority}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Compact Timeline */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader className="pb-2">
                <CardTitle className="text-white text-sm">Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />
                    <div className="text-xs">
                      <p className="text-white">Ticket created</p>
                      <p className="text-gray-400">{ticket.createdAt.toLocaleString()}</p>
                    </div>
                  </div>

                  {comments.map((comment) => (
                    <div key={comment.id} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0" />
                      <div className="text-xs">
                        <p className="text-white">Reply from {comment.userName}</p>
                        <p className="text-gray-400">{comment.createdAt.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
