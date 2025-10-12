import { useAuth } from "@/hooks/useAuth";
import { GraduationCap, BarChart3, BookOpen, Target, Bot, Users, Settings, Brain } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";

export default function Sidebar() {
  const { user } = useAuth();
  const [location] = useLocation();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const navigationItems = [
    { icon: BarChart3, label: "Dashboard", path: "/dashboard", badge: null },
    { icon: BookOpen, label: "My Courses", path: "/courses", badge: "6" },
    { icon: Target, label: "Learning Paths", path: "/learning-paths", badge: null },
    { icon: GraduationCap, label: "Skill Assessment", path: "/skill-assessment", badge: null },
    { icon: Bot, label: "AI Tutor", path: "/ai-tutor", badge: "•" },
    { icon: Brain, label: "Diagnostic Quiz", path: "/diagnostic-quiz", badge: null },
    { icon: BarChart3, label: "Progress", path: "/progress", badge: null },
    { icon: Users, label: "Study Groups", path: "/study-groups", badge: null },
  ];

  return (
    <div className="w-64 bg-white shadow-lg border-r border-slate-200 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <GraduationCap className="text-white text-lg" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">AdaptiveLearn</h1>
            <p className="text-sm text-slate-500">v1.0.0</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path || (item.path === "/dashboard" && location === "/");
          return (
            <Link key={item.label} href={item.path}>
              <div
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? "text-white" : ""}`} />
                <span className="font-medium">{item.label}</span>
                {item.badge && (
                  <span className="ml-auto">
                    {item.badge === "•" ? (
                      <span className={`w-2 h-2 rounded-full ${isActive ? "bg-white" : "bg-green-500"}`}></span>
                    ) : (
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        isActive ? "bg-white text-blue-600" : "bg-green-500 text-white"
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10">
            <AvatarImage 
              src={user?.profileImageUrl || ""} 
              alt={user?.firstName || "User"} 
            />
            <AvatarFallback>
              {user?.firstName?.[0] || user?.email?.[0] || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">
              {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email || "User"}
            </p>
            <p className="text-xs text-slate-500 truncate">Learner</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-slate-400 hover:text-slate-600"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
