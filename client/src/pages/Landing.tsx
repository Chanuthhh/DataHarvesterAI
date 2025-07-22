import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Bot, Target, TrendingUp, BarChart3, Users } from "lucide-react";

export default function Landing() {
  const handleSignIn = () => {
    window.location.href = "/signin";
  };
  
  const handleDemo = () => {
    window.location.href = "/dashboard";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">AdaptiveLearn</h1>
              <p className="text-sm text-slate-500">v1.0.0</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button onClick={handleDemo} variant="outline">
              Try Demo
            </Button>
            <Button onClick={handleSignIn} className="bg-blue-600 hover:bg-blue-700">
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Unlock Your Learning Potential
          </h2>
          <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
            Experience personalized learning paths designed to meet your unique needs. 
            Discover skill gap analysis and AI-powered recommendations that keep you engaged and motivated.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button onClick={handleSignIn} size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3">
              Get Started
            </Button>
            <Button onClick={handleDemo} size="lg" variant="outline" className="text-lg px-8 py-3">
              Try Demo
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <Target className="h-12 w-12 text-blue-600 mb-4" />
              <CardTitle>Personalized Learning Paths</CardTitle>
              <CardDescription>
                Adaptive learning experiences tailored to your unique journey
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-600 space-y-2">
                <li>• AI-powered course recommendations</li>
                <li>• Dynamic difficulty adjustment</li>
                <li>• Progress-based content delivery</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <BarChart3 className="h-12 w-12 text-green-600 mb-4" />
              <CardTitle>Skill Gap Analysis</CardTitle>
              <CardDescription>
                Identify knowledge gaps and receive targeted improvement suggestions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-600 space-y-2">
                <li>• Real-time skill assessment</li>
                <li>• Competency mapping</li>
                <li>• Performance analytics</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <Bot className="h-12 w-12 text-purple-600 mb-4" />
              <CardTitle>AI Learning Assistant</CardTitle>
              <CardDescription>
                Get personalized recommendations and learning support
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-600 space-y-2">
                <li>• Natural language queries</li>
                <li>• Intelligent tutoring</li>
                <li>• Study recommendations</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <TrendingUp className="h-12 w-12 text-orange-600 mb-4" />
              <CardTitle>Progress Tracking</CardTitle>
              <CardDescription>
                Monitor your learning journey with detailed analytics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-600 space-y-2">
                <li>• Learning dashboards</li>
                <li>• Achievement tracking</li>
                <li>• Performance insights</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <GraduationCap className="h-12 w-12 text-red-600 mb-4" />
              <CardTitle>Interactive Content</CardTitle>
              <CardDescription>
                Engage with multimedia content designed for effective learning
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-600 space-y-2">
                <li>• Video tutorials</li>
                <li>• Interactive exercises</li>
                <li>• Gamified challenges</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="h-12 w-12 text-blue-600 mb-4" />
              <CardTitle>Collaborative Learning</CardTitle>
              <CardDescription>
                Connect with peers and learn together in study groups
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-slate-600 space-y-2">
                <li>• Study groups</li>
                <li>• Peer discussions</li>
                <li>• Knowledge sharing</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-white rounded-xl p-12 shadow-sm border border-slate-200">
          <h3 className="text-2xl font-bold text-slate-900 mb-4">
            Ready to Transform Your Learning Journey?
          </h3>
          <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
            Join thousands of learners who have unlocked their potential with our adaptive learning platform and AI-powered recommendations.
          </p>
          <Button onClick={() => window.location.href = '/dashboard'} size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3">
            Begin Your Learning Adventure (Demo)
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-16 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="text-slate-600">© 2025 AdaptiveLearn. All rights reserved.</span>
          </div>
          <div className="flex space-x-6 text-sm text-slate-500">
            <a href="#" className="hover:text-slate-700">Privacy Policy</a>
            <a href="#" className="hover:text-slate-700">Terms of Service</a>
            <a href="#" className="hover:text-slate-700">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
