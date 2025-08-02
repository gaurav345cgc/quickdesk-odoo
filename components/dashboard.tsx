"use client"

import { useState, useMemo, useEffect } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search, Plus, ArrowUpDown, LogOut, Clock, CheckCircle, AlertCircle, Settings, ThumbsUp, ThumbsDown, User } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useTickets } from "@/hooks/useTickets"
import { useLenis } from "@/hooks/useLenis"
import DebugUser from "@/components/debug-user"
import type { Ticket, TicketStatus, TicketCategory } from "@/types"

interface DashboardProps {
  onViewTicket: (ticket: Ticket) => void
  onNavigate?: (route: string) => void
}

export default function Dashboard({ onViewTicket, onNavigate }: DashboardProps) {
  const { user, logout } = useAuth()
  const { tickets, loading, voteTicket } = useTickets(user)
  const lenis = useLenis()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "all">("all")
  const [categoryFilter, setCategoryFilter] = useState<TicketCategory | "all">("all")
  const [sortBy, setSortBy] = useState<"updated" | "created">("updated")

  // Add logging for debugging
  console.log("📊 Dashboard: Render", { 
    user: user ? { id: user.id, role: user.role, name: user.name } : null,
    ticketsCount: tickets.length,
    loading,
    tickets: tickets.map(t => ({ id: t.id, userId: t.userId, subject: t.subject }))
  })

  // Monitor user state changes
  useEffect(() => {
    console.log("📊 Dashboard: User state changed", { 
      user: user ? { id: user.id, role: user.role, name: user.name } : null 
    })
  }, [user])

  const filteredTickets = useMemo(() => {
    let filtered = tickets

    if (searchQuery) {
      filtered = filtered.filter(
        (ticket) =>
          ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ticket.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((ticket) => ticket.status === statusFilter)
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter((ticket) => ticket.category === categoryFilter)
    }

    filtered.sort((a, b) => {
      const dateA = sortBy === "updated" ? a.updatedAt : a.createdAt
      const dateB = sortBy === "updated" ? b.updatedAt : b.createdAt
      return dateB.getTime() - dateA.getTime()
    })

    return filtered
  }, [tickets, searchQuery, statusFilter, categoryFilter, sortBy])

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

  const stats = useMemo(() => {
    return {
      total: filteredTickets.length,
      open: filteredTickets.filter((t) => t.status === "open").length,
      inProgress: filteredTickets.filter((t) => t.status === "in-progress").length,
      resolved: filteredTickets.filter((t) => t.status === "resolved").length,
    }
  }, [filteredTickets])

  if (!user || loading) return null

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Compact Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600">
                <Settings className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">QuickDesk</h1>
                <p className="text-xs text-gray-400">Welcome, {user.name}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate?.("profile")}
                className="text-gray-400 hover:text-white hover:bg-slate-800 h-8 text-xs"
              >
                <User className="w-3 h-3 mr-1" />
                Profile
              </Button>

              {user.role === "admin" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate?.("admin")}
                  className="border-slate-600 text-gray-300 hover:bg-slate-800 h-8 text-xs"
                >
                  <Settings className="w-3 h-3 mr-1" />
                  Admin
                </Button>
              )}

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
        {/* Debug component - remove this after fixing the issue */}
        
        
        <Tabs defaultValue="tickets" className="space-y-4">
          <TabsList className="bg-slate-800 border-slate-700 h-9">
            <TabsTrigger value="tickets" className="data-[state=active]:bg-slate-700 text-sm">
              My Tickets
            </TabsTrigger>
            <TabsTrigger value="create" className="data-[state=active]:bg-slate-700 text-sm">
              Create Ticket
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tickets" className="space-y-4">
            {/* Compact Stats Cards */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { label: "Total", value: stats.total, icon: Settings, color: "text-blue-400" },
                { label: "Open", value: stats.open, icon: AlertCircle, color: "text-red-400" },
                { label: "Progress", value: stats.inProgress, icon: Clock, color: "text-yellow-400" },
                { label: "Resolved", value: stats.resolved, icon: CheckCircle, color: "text-green-400" },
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

            {/* Compact Filters */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  <div className="relative md:col-span-2">
                    <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
                    <Input
                      placeholder="Search tickets..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 bg-slate-700 border-slate-600 text-white h-8 text-sm"
                    />
                  </div>

                  <Select
                    value={statusFilter}
                    onValueChange={(value) => setStatusFilter(value as TicketStatus | "all")}
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white h-8 text-sm">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select
                    value={categoryFilter}
                    onValueChange={(value) => setCategoryFilter(value as TicketCategory | "all")}
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white h-8 text-sm">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="technical">Technical</SelectItem>
                      <SelectItem value="billing">Billing</SelectItem>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="bug-report">Bug Report</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button
                    variant="outline"
                    onClick={() => setSortBy(sortBy === "updated" ? "created" : "updated")}
                    className="border-slate-600 text-black-300 hover:bg-gray-300 h-8 text-sm"
                  >
                    <ArrowUpDown className="w-3 h-3 mr-1" />
                    {sortBy === "updated" ? "Updated" : "Created"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Compact Tickets List */}
            <div className="space-y-2">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                  <p className="text-gray-400 mt-2 text-sm">Loading tickets...</p>
                </div>
              ) : filteredTickets.length === 0 ? (
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="p-6 text-center">
                    <Settings className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">No tickets found</p>
                  </CardContent>
                </Card>
              ) : (
                filteredTickets.map((ticket, index) => (
                  <motion.div
                    key={ticket.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.02 }}
                  >
                    <Card
                      className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-all duration-200 cursor-pointer group"
                      onClick={() => onViewTicket(ticket)}
                    >
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          {/* Header with subject and status */}
                          <div className="flex items-start gap-2">
                            <h3 className="font-medium text-white group-hover:text-blue-400 transition-colors text-sm flex-1 break-words">
                              {ticket.subject}
                            </h3>
                            <Badge className={`${getStatusColor(ticket.status)} border text-xs px-1.5 py-0.5 flex-shrink-0`}>
                              {ticket.status.replace("-", " ")}
                            </Badge>
                          </div>

                          {/* Description */}
                          <p className="text-gray-400 text-xs break-words line-clamp-2 leading-relaxed">
                            {ticket.description}
                          </p>

                          {/* Footer metadata */}
                                                      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                              <span className="flex-shrink-0">#{ticket.id.slice(-6)}</span>
                              <span className="flex-shrink-0 capitalize">{ticket.category}</span>
                              <span className="flex-shrink-0">{ticket.updatedAt.toLocaleDateString()}</span>
                              {ticket.commentCount > 0 && (
                                <span className="flex-shrink-0">{ticket.commentCount} replies</span>
                              )}
                            </div>
                            
                            {/* Voting buttons */}
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  voteTicket(ticket.id, "upvote")
                                }}
                                className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                                  ticket.upvotes?.includes(user?.id || "")
                                    ? "bg-green-600 text-white"
                                    : "bg-slate-700 text-gray-400 hover:bg-slate-600"
                                }`}
                              >
                                <ThumbsUp className="w-3 h-3" />
                                <span>{ticket.upvotes?.length || 0}</span>
                              </button>
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  voteTicket(ticket.id, "downvote")
                                }}
                                className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                                  ticket.downvotes?.includes(user?.id || "")
                                    ? "bg-red-600 text-white"
                                    : "bg-slate-700 text-gray-400 hover:bg-slate-600"
                                }`}
                              >
                                <ThumbsDown className="w-3 h-3" />
                                <span>{ticket.downvotes?.length || 0}</span>
                              </button>
                            </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="create">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-6 text-center">
                <Plus className="w-8 h-8 text-blue-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">Create New Ticket</h3>
                <p className="text-gray-400 mb-4 text-sm">Need help? Create a support ticket.</p>
                <Button 
                  onClick={() => onNavigate?.("create-ticket")} 
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Ticket
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
