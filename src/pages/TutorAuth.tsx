import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const TutorAuth = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [signupOtpSent, setSignupOtpSent] = useState(false);

  const handleLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/auth/callback`;
      
      const { error } = await supabase.auth.signInWithOtp({
        email: loginEmail,
        options: {
          emailRedirectTo: redirectUrl,
        },
      });

      if (error) throw error;

      setLoginOtpSent(true);
      toast({
        title: "Check Your Email",
        description: "We've sent you a magic link to sign in.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send login link",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const redirectUrl = `${window.location.origin}/auth/callback`;

      // Store signup data in localStorage to use after email verification
      localStorage.setItem(
        "pendingTutorSignup",
        JSON.stringify({
          name: signupData.name,
          phone: signupData.phone,
        })
      );

      const { error } = await supabase.auth.signInWithOtp({
        email: signupData.email,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            name: signupData.name,
            phone: signupData.phone,
          },
        },
      });

      if (error) throw error;

      setSignupOtpSent(true);
      toast({
        title: "Check Your Email",
        description: "We've sent you a verification link to complete your signup.",
      });
    } catch (error: any) {
      toast({
        title: "Signup Failed",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-12 bg-muted/30">
        <div className="container max-w-md">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Tutor Access</CardTitle>
              <CardDescription>
                Login or create your tutor account to start connecting with students
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Login</TabsTrigger>
                  <TabsTrigger value="signup">Sign Up</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  {!loginOtpSent ? (
                    <form onSubmit={handleLoginOtp} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="login-email">Email Address</Label>
                        <Input
                          id="login-email"
                          type="email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="your.email@example.com"
                          required
                        />
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-primary hover:bg-primary/90"
                        disabled={isLoading || !loginEmail}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Sending Magic Link...
                          </>
                        ) : (
                          <>
                            <Mail className="mr-2 h-4 w-4" />
                            Send Login Link
                          </>
                        )}
                      </Button>
                    </form>
                  ) : (
                    <div className="space-y-4 text-center py-6">
                      <div className="flex justify-center">
                        <CheckCircle2 className="h-16 w-16 text-success" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold text-lg">Check Your Email</h3>
                        <p className="text-sm text-muted-foreground">
                          We've sent a magic link to <strong>{loginEmail}</strong>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Click the link in the email to sign in to your account.
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setLoginOtpSent(false);
                          setLoginEmail("");
                        }}
                        className="mt-4"
                      >
                        Send to Different Email
                      </Button>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="signup">
                  {!signupOtpSent ? (
                    <form onSubmit={handleSignup} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="signup-name">Full Name</Label>
                        <Input
                          id="signup-name"
                          value={signupData.name}
                          onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                          placeholder="Enter your full name"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="signup-email">Email Address</Label>
                        <Input
                          id="signup-email"
                          type="email"
                          value={signupData.email}
                          onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                          placeholder="your.email@example.com"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="signup-phone">Phone Number</Label>
                        <Input
                          id="signup-phone"
                          type="tel"
                          value={signupData.phone}
                          onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Your phone number will be manually verified by our admin team
                        </p>
                      </div>

                      <div className="bg-warning/10 border border-warning/20 rounded-lg p-3">
                        <p className="text-sm text-warning-foreground">
                          <strong>Note:</strong> After signup, your account will need admin approval 
                          before you can unlock student contacts.
                        </p>
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-primary hover:bg-primary/90"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating Account...
                          </>
                        ) : (
                          "Create Tutor Account"
                        )}
                      </Button>
                    </form>
                  ) : (
                    <div className="space-y-4 text-center py-6">
                      <div className="flex justify-center">
                        <CheckCircle2 className="h-16 w-16 text-success" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold text-lg">Verify Your Email</h3>
                        <p className="text-sm text-muted-foreground">
                          We've sent a verification link to <strong>{signupData.email}</strong>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Click the link to verify your email and complete your tutor account setup.
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSignupOtpSent(false);
                          setSignupData({ name: "", email: "", phone: "" });
                        }}
                        className="mt-4"
                      >
                        Use Different Email
                      </Button>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TutorAuth;
