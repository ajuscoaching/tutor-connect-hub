import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const FAQ = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 py-12 bg-muted/30">
        <div className="container max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
            <p className="text-lg text-muted-foreground">
              Find answers to common questions about TutorConnect
            </p>
          </div>

          <Tabs defaultValue="student" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="student">For Students</TabsTrigger>
              <TabsTrigger value="tutor">For Tutors</TabsTrigger>
            </TabsList>

            <TabsContent value="student" id="student">
              <Accordion type="single" collapsible className="w-full space-y-4">
                <AccordionItem value="item-1" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    Do I need to create an account to post a requirement?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    No! Students don't need to create an account. Simply fill out the requirement form with your 
                    contact details, verify your email via OTP, and approved tutors will be able to reach out to you.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-2" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    How many tutors can contact me?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Up to 10 verified tutors can unlock your contact information. Once 10 tutors have unlocked your 
                    requirement, it will be automatically closed to ensure you're not overwhelmed with contacts.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-3" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    How will tutors contact me?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Tutors who unlock your requirement will receive your phone number, email address, and a direct 
                    WhatsApp link. They can reach out through any of these channels based on your preference.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-4" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    Can I deactivate my requirement?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Yes! You'll receive a deactivation link in your confirmation email. Click it to verify via OTP 
                    and close your requirement. Deactivated posts won't be visible to tutors anymore.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-5" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    Is this platform for online or offline tutoring?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    TutorConnect is exclusively for online teaching. All sessions must be conducted through 
                    video calls, online platforms, or digital communication tools.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-6" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    Do I have to pay to post a requirement?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    No! Posting a requirement is completely free for students. There are no charges for students 
                    using our platform. You only pay your chosen tutor for their tutoring services.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-7" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    Can I repost if my requirement gets closed?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    If your requirement was closed because 10 tutors unlocked it, you can repost starting from 
                    the next calendar month. This prevents spam and ensures fair distribution of opportunities.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-8" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    How is my phone number verified?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Your phone number is collected for record-keeping and admin verification purposes only. 
                    It won't be shared with tutors until they unlock your requirement with coins.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>

            <TabsContent value="tutor" id="tutor">
              <Accordion type="single" collapsible className="w-full space-y-4">
                <AccordionItem value="item-1" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    How do I become a verified tutor?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Sign up with your email and verify via OTP. Provide your phone number during signup. 
                    Our admin team will manually verify your phone number and approve your account before you 
                    can start accessing student requirements.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-2" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    What is the coin system?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Coins are used to unlock student contact information. You receive 200 free coins at the 
                    start of each calendar month. Unlocking one student's contact costs 20 coins. You can 
                    purchase additional coins anytime via Razorpay.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-3" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    Do purchased coins expire?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    No! Coins you purchase never expire. However, the 200 free coins are reset monthly. 
                    Your purchased coins remain in your account indefinitely.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-4" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    What information do I get when I unlock a student?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    When you spend 20 coins to unlock a student's requirement, you get their phone number, 
                    email address, and a direct WhatsApp link button. You can then reach out through your 
                    preferred channel.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-5" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    Can I unlock the same student multiple times?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    No, once you've unlocked a student's requirement, their contact details remain accessible 
                    to you. You cannot unlock the same requirement twice.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-6" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    How many tutors can unlock one student requirement?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Maximum 10 tutors can unlock each student requirement. Once 10 unlocks occur, the 
                    requirement is automatically closed and no further unlocks are possible.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-7" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    What if I accidentally unlock a wrong requirement?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    Contact our admin team through the contact page. For genuine mistakes or spam listings, 
                    admin can manually refund your 20 coins. Provide details about the issue.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-8" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    How do I purchase more coins?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    From your tutor dashboard, click "Buy Coins" to see available packages. Payments are 
                    processed securely through Razorpay (supports UPI, cards, net banking). Coins are 
                    credited immediately after successful payment.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-9" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    Can students contact me directly?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    No, students cannot contact tutors directly through the platform. Only tutors who unlock 
                    student requirements can initiate contact. This ensures a fair system where tutors invest 
                    coins to access opportunities.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="item-10" className="bg-card border rounded-lg px-6">
                  <AccordionTrigger className="hover:no-underline">
                    When do I get my monthly free coins?
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    200 free coins are automatically credited to all approved tutors on the 1st day of each 
                    calendar month. This resets monthly to give everyone a fair chance.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FAQ;
