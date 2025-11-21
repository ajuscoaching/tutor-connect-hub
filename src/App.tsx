import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import PostRequirement from "./pages/PostRequirement";
import TutorAuth from "./pages/TutorAuth";
import AuthCallback from "./pages/AuthCallback";
import TutorDashboard from "./pages/TutorDashboard";
import HowItWorks from "./pages/HowItWorks";
import FAQ from "./pages/FAQ";
import Contact from "./pages/Contact";
import Disclaimer from "./pages/Disclaimer";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminTutors from "./pages/admin/AdminTutors";
import AdminRequirements from "./pages/admin/AdminRequirements";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminCoinsSettings from "./pages/admin/AdminCoinsSettings";
import AdminUnlocks from "./pages/admin/AdminUnlocks";
import AdminSettings from "./pages/admin/AdminSettings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/post-requirement" element={<PostRequirement />} />
          <Route path="/auth/tutor" element={<TutorAuth />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/dashboard/tutor" element={<TutorDashboard />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/disclaimer" element={<Disclaimer />} />
          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/tutors" element={<AdminTutors />} />
          <Route path="/admin/requirements" element={<AdminRequirements />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/coins-settings" element={<AdminCoinsSettings />} />
          <Route path="/admin/unlocks" element={<AdminUnlocks />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
