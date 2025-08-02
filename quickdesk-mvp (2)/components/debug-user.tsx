"use client"

import { useAuth } from "@/hooks/useAuth"
import { useTickets } from "@/hooks/useTickets"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase"

export default function DebugUser() {
  const { user, loading } = useAuth()
  const { tickets, loading: ticketsLoading } = useTickets(user)
  const [directQueryResult, setDirectQueryResult] = useState<any>(null)
  const [testing, setTesting] = useState(false)

  const testDirectQuery = async () => {
    if (!user) return
    
    setTesting(true)
    try {
      console.log("🧪 Debug: Testing direct Firestore query...")
      
      // Test 1: Query tickets for this user
      const ticketsQuery = query(collection(db, "tickets"), where("userId", "==", user.id))
      const ticketsSnapshot = await getDocs(ticketsQuery)
      
      const userTickets = ticketsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      
      console.log("🧪 Debug: Direct query result", userTickets)
      setDirectQueryResult(userTickets)
      
    } catch (error) {
      console.error("🧪 Debug: Direct query error", error)
      setDirectQueryResult({ error: error instanceof Error ? error.message : String(error) })
    } finally {
      setTesting(false)
    }
  }

  return (
    <Card className="bg-red-900/20 border-red-500/30 mb-4">
      <CardHeader>
        <CardTitle className="text-red-400 text-sm">🔍 Debug Info</CardTitle>
      </CardHeader>
      <CardContent className="text-xs">
        <div className="space-y-2">
          <div>
            <strong>Auth Loading:</strong> {loading ? "Yes" : "No"}
          </div>
          <div>
            <strong>User:</strong> {user ? JSON.stringify({ id: user.id, role: user.role, name: user.name }) : "null"}
          </div>
          <div>
            <strong>Tickets Loading:</strong> {ticketsLoading ? "Yes" : "No"}
          </div>
          <div>
            <strong>Tickets Count (useTickets):</strong> {tickets.length}
          </div>
          <div>
            <strong>Tickets (useTickets):</strong>
            <ul className="ml-4 mt-1">
              {tickets.map(ticket => (
                <li key={ticket.id}>
                  ID: {ticket.id} | UserID: {ticket.userId} | Subject: {ticket.subject}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="mt-4 pt-2 border-t border-red-500/30">
            <Button 
              onClick={testDirectQuery} 
              disabled={testing || !user}
              size="sm"
              className="text-xs"
            >
              {testing ? "Testing..." : "Test Direct Query"}
            </Button>
            
            {directQueryResult && (
              <div className="mt-2">
                <strong>Direct Query Result:</strong>
                <pre className="text-xs mt-1 bg-black/20 p-2 rounded overflow-x-auto whitespace-pre-wrap break-words">
                  {JSON.stringify(directQueryResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 