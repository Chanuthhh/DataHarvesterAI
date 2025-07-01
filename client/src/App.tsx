import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Courses from "@/pages/Courses";
import LearningPaths from "@/pages/LearningPaths";
import SkillAssessment from "@/pages/SkillAssessment";
import AITutor from "@/pages/AITutor";
import ProgressPage from "@/pages/Progress";
import StudyGroups from "@/pages/StudyGroups";
import DiagnosticQuiz from "@/pages/DiagnosticQuiz";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/courses" component={Courses} />
          <Route path="/learning-paths" component={LearningPaths} />
          <Route path="/skill-assessment" component={SkillAssessment} />
          <Route path="/ai-tutor" component={AITutor} />
          <Route path="/diagnostic" component={DiagnosticQuiz} />
          <Route path="/progress" component={ProgressPage} />
          <Route path="/study-groups" component={StudyGroups} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
