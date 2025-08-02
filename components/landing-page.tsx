"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import {
  Headphones,
  Zap,
  Shield,
  ArrowRight,
  Loader2,
  Users,
  Clock,
  MessageSquare,
  BarChart3,
  CheckCircle,
  Star,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import type { UserRole } from "@/types"

export default function LandingPage() {
  const [isUserLoginOpen, setIsUserLoginOpen] = useState(false)
  const [isStaffLoginOpen, setIsStaffLoginOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const { login, register } = useAuth()

  const handleAuth = async (email: string, password: string, name: string, role: UserRole, isLogin: boolean) => {
    setIsLoading(true)
    setError("")

    try {
      if (isLogin) {
        await login(email, password)
      } else {
        await register(email, password, name, role)
      }
      setIsUserLoginOpen(false)
      setIsStaffLoginOpen(false)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 blur-3xl" />

        <div className="relative container mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="flex items-center justify-center mb-6">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg shadow-blue-500/25">
                <Headphones className="w-8 h-8 text-white" />
              </div>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              QuickDesk
            </h1>

            <p className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed">
              Lightning-fast support tickets. Seamless collaboration.
              <br />
              <span className="text-blue-400">Built for modern teams.</span>
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              {/* User Login Button */}
              <Dialog open={isUserLoginOpen} onOpenChange={setIsUserLoginOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="lg"
                    className="group bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300"
                  >
                    Login as User
                    <Users className="ml-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-slate-900 border-slate-700 max-w-md">
                  <UserLoginModal onAuth={handleAuth} isLoading={isLoading} error={error} />
                </DialogContent>
              </Dialog>

              {/* Staff Login Button */}
              <Dialog open={isStaffLoginOpen} onOpenChange={setIsStaffLoginOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="lg"
                    className="group bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300"
                  >
                    Staff Login
                    <Shield className="ml-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-slate-900 border-slate-700 max-w-md">
                  <StaffLoginModal onAuth={handleAuth} isLoading={isLoading} error={error} />
                </DialogContent>
              </Dialog>

              <Button
                variant="outline"
                size="lg"
                className="border-slate-600 text-gray-300 hover:bg-slate-800 px-8 py-6 text-lg rounded-xl bg-transparent"
              >
                Learn More
              </Button>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
              {[
                { number: "10K+", label: "Active Users" },
                { number: "50K+", label: "Tickets Resolved" },
                { number: "99.9%", label: "Uptime" },
                { number: "24/7", label: "Support" },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                  className="text-center"
                >
                  <div className="text-2xl md:text-3xl font-bold text-white mb-2">{stat.number}</div>
                  <div className="text-gray-400 text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-slate-900/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Everything you need for support</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Streamline your support workflow with powerful tools designed for efficiency and collaboration
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Lightning Fast",
                description:
                  "Instant ticket creation and real-time updates keep your team moving at the speed of business.",
              },
              {
                icon: Shield,
                title: "Role-Based Access",
                description: "Granular permissions ensure the right people have access to the right information.",
              },
              {
                icon: Headphones,
                title: "24/7 Support",
                description: "Round-the-clock assistance with intelligent routing and automated workflows.",
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-all duration-300 group h-full">
                  <CardHeader>
                    <div className="p-3 rounded-xl bg-gradient-to-r from-blue-600/20 to-purple-600/20 w-fit group-hover:from-blue-600/30 group-hover:to-purple-600/30 transition-all duration-300">
                      <feature.icon className="w-6 h-6 text-blue-400" />
                    </div>
                    <CardTitle className="text-white">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-400">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced Features Section */}
      <div className="py-20 bg-slate-950">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Advanced Features</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Powerful tools that scale with your business needs
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: "Team Collaboration",
                description: "Work together seamlessly with real-time updates and shared workspaces.",
              },
              {
                icon: BarChart3,
                title: "Analytics & Insights",
                description: "Track performance metrics and gain insights into your support operations.",
              },
              {
                icon: MessageSquare,
                title: "Smart Routing",
                description: "Automatically route tickets to the right team members based on expertise.",
              },
              {
                icon: Clock,
                title: "SLA Management",
                description: "Set and track service level agreements to ensure timely responses.",
              },
              {
                icon: Shield,
                title: "Enterprise Security",
                description: "Bank-level security with encryption, SSO, and compliance features.",
              },
              {
                icon: CheckCircle,
                title: "Automation",
                description: "Automate repetitive tasks and workflows to boost productivity.",
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="p-6 rounded-lg bg-slate-800/30 border border-slate-700/50 hover:bg-slate-800/50 transition-all duration-300 group">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-blue-600/20 to-purple-600/20 w-fit group-hover:from-blue-600/30 group-hover:to-purple-600/30 transition-all duration-300 mb-4">
                    <feature.icon className="w-5 h-5 text-blue-400" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
                  <p className="text-gray-400 text-sm">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-20 bg-slate-900/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Trusted by teams worldwide</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              See what our customers have to say about QuickDesk
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                quote: "QuickDesk transformed our support process. Response times improved by 60% in the first month.",
                author: "Sarah Johnson",
                role: "Support Manager",
                company: "TechCorp",
                rating: 5,
              },
              {
                quote:
                  "The real-time collaboration features are game-changing. Our team works more efficiently than ever.",
                author: "Mike Chen",
                role: "IT Director",
                company: "StartupXYZ",
                rating: 5,
              },
              {
                quote: "Simple to use, powerful features, and excellent customer support. Highly recommended!",
                author: "Emily Davis",
                role: "Operations Lead",
                company: "GrowthCo",
                rating: 5,
              },
            ].map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="bg-slate-800/50 border-slate-700 h-full">
                  <CardContent className="p-6">
                    <div className="flex mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-gray-300 mb-4 italic">"{testimonial.quote}"</p>
                    <div>
                      <p className="text-white font-semibold">{testimonial.author}</p>
                      <p className="text-gray-400 text-sm">
                        {testimonial.role} at {testimonial.company}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-slate-950">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Ready to transform your support?</h2>
            <p className="text-gray-400 text-lg mb-8">
              Join thousands of teams who trust QuickDesk to deliver exceptional customer support.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {/* User Login Button */}
              <Dialog open={isUserLoginOpen} onOpenChange={setIsUserLoginOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="lg"
                    className="group bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300"
                  >
                    Start as User
                    <Users className="ml-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-slate-900 border-slate-700 max-w-md">
                  <UserLoginModal onAuth={handleAuth} isLoading={isLoading} error={error} />
                </DialogContent>
              </Dialog>

              {/* Staff Login Button */}
              <Dialog open={isStaffLoginOpen} onOpenChange={setIsStaffLoginOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="lg"
                    className="group bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300"
                  >
                    Staff Access
                    <Shield className="ml-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-slate-900 border-slate-700 max-w-md">
                  <StaffLoginModal onAuth={handleAuth} isLoading={isLoading} error={error} />
                </DialogContent>
              </Dialog>
            </div>

            <p className="text-gray-500 text-sm mt-4">No credit card required • 14-day free trial</p>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 bg-slate-900 border-t border-slate-800">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600">
                  <Headphones className="w-4 h-4 text-white" />
                </div>
                <span className="text-white font-bold">QuickDesk</span>
              </div>
              <p className="text-gray-400 text-sm">
                The modern helpdesk solution for teams that care about exceptional support.
              </p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Features</li>
                <li>Pricing</li>
                <li>Integrations</li>
                <li>API</li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>About</li>
                <li>Blog</li>
                <li>Careers</li>
                <li>Contact</li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Help Center</li>
                <li>Documentation</li>
                <li>Status</li>
                <li>Security</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-8 pt-8 text-center">
            <p className="text-gray-400 text-sm">© 2024 QuickDesk. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// User Login Modal - Only for users
function UserLoginModal({
  onAuth,
  isLoading,
  error,
}: {
  onAuth: (email: string, password: string, name: string, role: UserRole, isLogin: boolean) => void
  isLoading: boolean
  error: string
}) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [isLogin, setIsLogin] = useState(true)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAuth(email, password, name, "user", isLogin)
  }

  return (
    <div className="p-4">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center mb-3">
          <div className="p-2 rounded-lg bg-gradient-to-r from-blue-600/20 to-cyan-600/20">
            <Users className="w-6 h-6 text-blue-400" />
          </div>
        </div>
        <h2 className="text-xl font-bold text-white mb-1">User Access</h2>
        <p className="text-gray-400 text-sm">{isLogin ? "Sign in to your account" : "Create a new account"}</p>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-sm">{error}</div>
      )}

      <Tabs value={isLogin ? "login" : "register"} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-slate-800 mb-4">
          <TabsTrigger
            value="login"
            onClick={() => setIsLogin(true)}
            className="data-[state=active]:bg-blue-600 text-sm"
          >
            Login
          </TabsTrigger>
          <TabsTrigger
            value="register"
            onClick={() => setIsLogin(false)}
            className="data-[state=active]:bg-blue-600 text-sm"
          >
            Register
          </TabsTrigger>
        </TabsList>

        <form onSubmit={handleSubmit} className="space-y-3">
          {!isLogin && (
            <div>
              <Label htmlFor="user-name" className="text-white text-sm">
                Name
              </Label>
              <Input
                id="user-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="bg-slate-800 border-slate-600 text-white text-sm h-9"
                required
              />
            </div>
          )}

          <div>
            <Label htmlFor="user-email" className="text-white text-sm">
              Email
            </Label>
            <Input
              id="user-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="bg-slate-800 border-slate-600 text-white text-sm h-9"
              required
            />
          </div>

          <div>
            <Label htmlFor="user-password" className="text-white text-sm">
              Password
            </Label>
            <Input
              id="user-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-slate-800 border-slate-600 text-white text-sm h-9"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading || !email || !password || (!isLogin && !name)}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white h-10 mt-4"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              `${isLogin ? "Login" : "Register"} as User`
            )}
          </Button>
        </form>
      </Tabs>
    </div>
  )
}

// Staff Login Modal - For agents and admins
function StaffLoginModal({
  onAuth,
  isLoading,
  error,
}: {
  onAuth: (email: string, password: string, name: string, role: UserRole, isLogin: boolean) => void
  isLoading: boolean
  error: string
}) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [isLogin, setIsLogin] = useState(true)

  const handleSubmit = (e: React.FormEvent, role: "agent" | "admin") => {
    e.preventDefault()
    onAuth(email, password, name, role, isLogin)
  }

  return (
    <div className="p-4">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center mb-3">
          <div className="p-2 rounded-lg bg-gradient-to-r from-purple-600/20 to-pink-600/20">
            <Shield className="w-6 h-6 text-purple-400" />
          </div>
        </div>
        <h2 className="text-xl font-bold text-white mb-1">Staff Access</h2>
        <p className="text-gray-400 text-sm">{isLogin ? "Sign in to your staff account" : "Create a new staff account"}</p>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-sm">{error}</div>
      )}

      <Tabs value={isLogin ? "login" : "register"} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-slate-800 mb-4">
          <TabsTrigger
            value="login"
            onClick={() => setIsLogin(true)}
            className="data-[state=active]:bg-purple-600 text-sm"
          >
            Login
          </TabsTrigger>
          <TabsTrigger
            value="register"
            onClick={() => setIsLogin(false)}
            className="data-[state=active]:bg-purple-600 text-sm"
          >
            Register
          </TabsTrigger>
        </TabsList>

        <div className="space-y-3">
          {!isLogin && (
            <div>
              <Label htmlFor="staff-name" className="text-white text-sm">
                Name
              </Label>
              <Input
                id="staff-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="bg-slate-800 border-slate-600 text-white text-sm h-9"
                required
              />
            </div>
          )}

          <div>
            <Label htmlFor="staff-email" className="text-white text-sm">
              Email
            </Label>
            <Input
              id="staff-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@company.com"
              className="bg-slate-800 border-slate-600 text-white text-sm h-9"
              required
            />
          </div>

          <div>
            <Label htmlFor="staff-password" className="text-white text-sm">
              Password
            </Label>
            <Input
              id="staff-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-slate-800 border-slate-600 text-white text-sm h-9"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button
              type="submit"
              onClick={(e) => handleSubmit(e, "agent")}
              disabled={isLoading || !email || !password || (!isLogin && !name)}
              className="bg-green-600 hover:bg-green-700 text-white h-10"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                `${isLogin ? "Login" : "Register"} as Agent`
              )}
            </Button>
            <Button
              type="submit"
              onClick={(e) => handleSubmit(e, "admin")}
              disabled={isLoading || !email || !password || (!isLogin && !name)}
              className="bg-purple-600 hover:bg-purple-700 text-white h-10"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                `${isLogin ? "Login" : "Register"} as Admin`
              )}
            </Button>
          </div>
        </div>
      </Tabs>
    </div>
  )
}
