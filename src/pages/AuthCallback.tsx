import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

const AuthCallback = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState("Verifying your email...");

  useEffect(() => {
    handleAuthCallback();
  }, []);

  const handleAuthCallback = async () => {
    try {
      // Get the session from the URL
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError) {
        console.error("Session error:", sessionError);
        setStatus("Authentication failed. Redirecting...");
        setTimeout(() => navigate("/auth/tutor"), 2000);
        return;
      }

      if (!session || !session.user) {
        setStatus("No session found. Redirecting to login...");
        setTimeout(() => navigate("/auth/tutor"), 2000);
        return;
      }

      setStatus("Creating your tutor profile...");

      // Check if tutor record exists
      const { data: existingTutor, error: fetchError } = await supabase
        .from("tutors")
        .select("*")
        .eq("id", session.user.id)
        .maybeSingle();

      if (fetchError) {
        console.error("Error fetching tutor:", fetchError);
      }

      // If tutor doesn't exist, create the record
      if (!existingTutor) {
        // Get signup data from localStorage (if available)
        const pendingSignupData = localStorage.getItem("pendingTutorSignup");
        let name = session.user.user_metadata?.name || "";
        let phone = session.user.user_metadata?.phone || "";

        if (pendingSignupData) {
          try {
            const parsed = JSON.parse(pendingSignupData);
            name = parsed.name || name;
            phone = parsed.phone || phone;
            localStorage.removeItem("pendingTutorSignup");
          } catch (e) {
            console.error("Failed to parse pending signup data:", e);
          }
        }

        // Create tutor record
        const { error: insertError } = await supabase.from("tutors").insert({
          id: session.user.id,
          name: name,
          email: session.user.email!,
          phone: phone,
          email_verified: true,
          paid_coins: 0,
          free_coins: 20,
          free_coin_expiry_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          free_coins_available_at: null,
          is_approved: false,
          phone_verified_by_admin: false,
        });

        if (insertError) {
          console.error("Error creating tutor:", insertError);
          setStatus("Failed to create profile. Redirecting...");
          setTimeout(() => navigate("/auth/tutor"), 2000);
          return;
        }
      }

      setStatus("Success! Redirecting to dashboard...");
      setTimeout(() => navigate("/dashboard/tutor"), 1000);
    } catch (error) {
      console.error("Auth callback error:", error);
      setStatus("An error occurred. Redirecting to login...");
      setTimeout(() => navigate("/auth/tutor"), 2000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="text-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
        <p className="text-lg text-foreground">{status}</p>
      </div>
    </div>
  );
};

export default AuthCallback;
