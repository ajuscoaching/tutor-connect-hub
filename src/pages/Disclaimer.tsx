import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

const Disclaimer = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-12 bg-muted/30">
        <div className="container max-w-4xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Platform Disclaimer</h1>
            <p className="text-lg text-muted-foreground">
              Important information about using TutorConnect
            </p>
          </div>

          <Card className="border-2 mb-6">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4 mb-6 p-4 bg-warning/10 rounded-lg border border-warning/20">
                <AlertCircle className="h-6 w-6 text-warning flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Please Read Carefully</h3>
                  <p className="text-sm text-muted-foreground">
                    By using TutorConnect, you acknowledge and agree to the terms outlined in this disclaimer.
                  </p>
                </div>
              </div>

              <div className="space-y-6 text-sm text-foreground/90">
                <section>
                  <h2 className="text-xl font-semibold mb-3">1. Platform Nature</h2>
                  <p className="mb-2">
                    TutorConnect is a marketplace platform that connects students with tutors for online education services. 
                    We are not an education provider, tutoring service, or employment agency.
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                    <li>We facilitate connections between students and independent tutors</li>
                    <li>We do not employ, supervise, or control tutors listed on our platform</li>
                    <li>We are not responsible for the quality or outcome of tutoring sessions</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold mb-3">2. Verification Process</h2>
                  <p className="mb-2">
                    While we manually verify tutor phone numbers and approve accounts:
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                    <li>We do not verify educational credentials or teaching qualifications</li>
                    <li>We do not conduct background checks or police verification</li>
                    <li>Students are responsible for their own due diligence when selecting tutors</li>
                    <li>We recommend interviewing tutors and requesting relevant certifications</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold mb-3">3. Transactions and Payments</h2>
                  <p className="mb-2">
                    Regarding tuition fees and platform payments:
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                    <li>All tuition fee negotiations and payments occur directly between students and tutors</li>
                    <li>TutorConnect is not involved in tuition fee transactions</li>
                    <li>Coin purchases on our platform are for unlocking contact information only</li>
                    <li>Coins are non-refundable except in cases of platform error or spam</li>
                    <li>We are not liable for disputes between students and tutors regarding fees</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold mb-3">4. Privacy and Data Protection</h2>
                  <p className="mb-2">
                    Regarding personal information:
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                    <li>Student contact information is shared only with tutors who unlock requirements</li>
                    <li>Once unlocked, we cannot control how tutors use the contact information</li>
                    <li>Users are responsible for protecting their own personal information</li>
                    <li>We store data securely but cannot guarantee absolute security</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold mb-3">5. Online Teaching Only</h2>
                  <p className="mb-2">
                    This platform is exclusively for online tutoring:
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                    <li>All sessions must be conducted online through digital platforms</li>
                    <li>We prohibit in-person meetings arranged through our platform</li>
                    <li>Users who violate this policy may have their accounts terminated</li>
                    <li>We are not liable for any arrangements made outside online teaching</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold mb-3">6. Limitation of Liability</h2>
                  <p className="mb-2">
                    TutorConnect shall not be held liable for:
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                    <li>Quality, accuracy, or effectiveness of tutoring services</li>
                    <li>Disputes between students and tutors</li>
                    <li>Loss, damage, or harm arising from use of our platform</li>
                    <li>Misrepresentation by any user of the platform</li>
                    <li>Technical issues, downtime, or data loss</li>
                    <li>Actions or conduct of any tutor or student</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold mb-3">7. User Responsibilities</h2>
                  <p className="mb-2">
                    All users must:
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                    <li>Provide accurate and truthful information</li>
                    <li>Conduct themselves professionally and ethically</li>
                    <li>Comply with all applicable laws and regulations</li>
                    <li>Not engage in fraud, spam, or malicious activities</li>
                    <li>Not misuse or attempt to circumvent platform systems</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold mb-3">8. Admin Rights</h2>
                  <p className="mb-2">
                    TutorConnect administration reserves the right to:
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                    <li>Approve, reject, or revoke any user account</li>
                    <li>Remove or close any requirement posting</li>
                    <li>Issue refunds at our discretion for platform errors</li>
                    <li>Modify platform rules and coin pricing</li>
                    <li>Suspend or terminate accounts for policy violations</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold mb-3">9. No Guarantees</h2>
                  <p className="mb-2">
                    We make no guarantees regarding:
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4 text-muted-foreground">
                    <li>Academic performance or learning outcomes</li>
                    <li>Number of tutor responses to student requirements</li>
                    <li>Quality or suitability of any tutor-student match</li>
                    <li>Continuous platform availability or uptime</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-xl font-semibold mb-3">10. Changes to Terms</h2>
                  <p className="text-muted-foreground">
                    TutorConnect reserves the right to modify this disclaimer and platform policies at any time. 
                    Continued use of the platform after changes constitutes acceptance of the modified terms. 
                    Users are responsible for regularly reviewing this page for updates.
                  </p>
                </section>

                <section className="border-t pt-6">
                  <h2 className="text-xl font-semibold mb-3">Contact for Concerns</h2>
                  <p className="text-muted-foreground">
                    If you have questions or concerns about this disclaimer, please contact us through our contact page 
                    or email support@tutorconnect.com
                  </p>
                </section>

                <div className="bg-muted/50 p-6 rounded-lg border">
                  <p className="text-xs text-center text-muted-foreground">
                    Last updated: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Disclaimer;
