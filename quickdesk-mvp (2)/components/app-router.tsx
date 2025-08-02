"use client"

import { useState, useEffect } from "react"
import { useAuthContext } from "@/components/auth-provider"
import LandingPage from "@/components/landing-page"
import Dashboard from "@/components/dashboard"
import CreateTicket from "@/components/create-ticket"
import TicketDetail from "@/components/ticket-detail"
import AdminPanel from "@/components/admin-panel"
import UserProfile from "@/components/user-profile"
import UpgradeRequests from "@/components/upgrade-requests"
import type { Ticket } from "@/types"

type Route = "landing" | "dashboard" | "create-ticket" | "ticket-detail" | "admin" | "profile" | "upgrade-requests"

interface AppRouterProps {
  initialRoute?: Route
}

export default function AppRouter({ initialRoute = "landing" }: AppRouterProps) {
  const { user, loading, isAuthenticated } = useAuthContext()
  const [currentRoute, setCurrentRoute] = useState<Route>(initialRoute)
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)

  // Handle route changes based on authentication
  useEffect(() => {
    if (!loading) {
      if (isAuthenticated && currentRoute === "landing") {
        setCurrentRoute("dashboard")
      } else if (!isAuthenticated && currentRoute !== "landing") {
        setCurrentRoute("landing")
      }
    }
  }, [isAuthenticated, loading, currentRoute])

  const navigate = (route: Route, ticket?: Ticket) => {
    if (route === "ticket-detail" && ticket) {
      setSelectedTicket(ticket)
    }
    setCurrentRoute(route)
  }

  const handleViewTicket = (ticket: Ticket) => {
    navigate("ticket-detail", ticket)
  }

  const handleNavigate = (route: string) => {
    switch (route) {
      case "dashboard":
        navigate("dashboard")
        break
      case "create-ticket":
        navigate("create-ticket")
        break
      case "admin":
        navigate("admin")
        break
      case "profile":
        navigate("profile")
        break
      case "upgrade-requests":
        navigate("upgrade-requests")
        break
      default:
        navigate("dashboard")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  // Render based on current route
  switch (currentRoute) {
    case "landing":
      return <LandingPage />
    
    case "dashboard":
      return isAuthenticated ? (
        <Dashboard onViewTicket={handleViewTicket} onNavigate={handleNavigate} />
      ) : null
    
    case "create-ticket":
      return isAuthenticated ? (
        <CreateTicket onNavigate={handleNavigate} />
      ) : null
    
    case "ticket-detail":
      return isAuthenticated && selectedTicket ? (
        <TicketDetail ticket={selectedTicket} onNavigate={handleNavigate} />
      ) : null
    
    case "admin":
      return isAuthenticated && user?.role === "admin" ? (
        <AdminPanel onNavigate={handleNavigate} />
      ) : null
    
    case "profile":
      return isAuthenticated ? (
        <UserProfile onNavigate={handleNavigate} />
      ) : null
    
    case "upgrade-requests":
      return isAuthenticated && user?.role === "admin" ? (
        <UpgradeRequests onNavigate={handleNavigate} />
      ) : null
    
    default:
      return <LandingPage />
  }
} 