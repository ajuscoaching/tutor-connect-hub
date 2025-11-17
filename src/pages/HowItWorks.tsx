import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Users, FileText, Coins, Phone, Shield, CheckCircle2 } from "lucide-react";

const HowItWorks = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-12">
        <div className="container max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">How TutorConnect Works</h1>
            <p className="text-lg text-muted-foreground">
              A simple, transparent process connecting students with qualified online tutors
            </p>
          </div>

          {/* For Students */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-8 text-center">For Students</h2>
            
            <div className="space-y-6">
              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">1. Post Your Requirement</h3>
                      <p className="text-muted-foreground">
                        Fill out a simple form with your subject, class level, budget, and learning goals. 
                        No account needed - just provide your email and phone number for tutors to contact you.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="h-6 w-6 text-success" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">2. Verify Your Email</h3>
                      <p className="text-muted-foreground">
                        You'll receive a verification email. Click the link to confirm your requirement. 
                        This ensures genuine requests and prevents spam.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Phone className="h-6 w-6 text-secondary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">3. Tutors Reach Out</h3>
                      <p className="text-muted-foreground">
                        Verified tutors who match your requirements will unlock your contact details (up to 10 tutors max). 
                        They'll reach out via phone, email, or WhatsApp to discuss your needs.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-muted/50 p-6 rounded-lg">
                <h4 className="font-semibold mb-3">Important Notes:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Maximum 10 tutors can unlock your requirement</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Once 10 unlocks occur, your requirement is automatically closed</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>You can deactivate your post anytime using the link in your confirmation email</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Platform is 100% for online teaching only</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* For Tutors */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold mb-8 text-center">For Tutors</h2>
            
            <div className="space-y-6">
              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">1. Create Your Account</h3>
                      <p className="text-muted-foreground">
                        Sign up with email verification (OTP). Provide your phone number for admin verification. 
                        Complete your profile with subjects, experience, and hourly rate.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Shield className="h-6 w-6 text-success" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">2. Get Approved</h3>
                      <p className="text-muted-foreground">
                        Our admin team will manually verify your phone number and approve your account. 
                        This ensures quality and prevents spam on our platform.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-coin/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <Coins className="h-6 w-6 text-coin" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">3. Use Coins to Unlock Contacts</h3>
                      <p className="text-muted-foreground">
                        Browse student requirements and use 20 coins to unlock their contact details 
                        (phone, email, WhatsApp link). You receive 200 free coins every month!
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-muted/50 p-6 rounded-lg">
                <h4 className="font-semibold mb-3">Coin System:</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-coin mt-0.5">•</span>
                    <span>200 free coins credited at the start of each calendar month</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-coin mt-0.5">•</span>
                    <span>20 coins required to unlock one student's contact</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-coin mt-0.5">•</span>
                    <span>Purchased coins never expire</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-coin mt-0.5">•</span>
                    <span>Buy additional coins anytime via secure Razorpay payment</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-coin mt-0.5">•</span>
                    <span>Each requirement can be unlocked by maximum 10 tutors</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Platform Rules */}
          <section className="bg-gradient-primary text-white p-8 rounded-lg">
            <h2 className="text-2xl font-bold mb-4">Platform Rules & Guidelines</h2>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-0.5">✓</span>
                <span>This is an online-teaching-only platform</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5">✓</span>
                <span>All tutor accounts require admin approval</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5">✓</span>
                <span>Student contact details are protected until unlocked</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5">✓</span>
                <span>Fair coin system ensures equal opportunity for all tutors</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5">✓</span>
                <span>Admin can override restrictions or issue refunds for spam/mistakes</span>
              </li>
            </ul>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default HowItWorks;
