import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Coins, Search, Unlock, ExternalLink } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Tutor {
  id: string;
  name: string;
  email: string;
  phone: string;
  paid_coins: number;
  free_coins: number;
  free_coin_expiry_at: string | null;
  free_coins_available_at: string | null;
  is_approved: boolean;
  phone_verified_by_admin: boolean;
}

interface StudentRequirement {
  id: string;
  name: string;
  subject: string;
  class: string;
  description: string;
  hourly_rate: number;
  preferred_time: string;
  created_at: string;
  approved: boolean;
  closed: boolean;
  unlock_count: number;
  email?: string;
  phone?: string;
}

interface Transaction {
  id: string;
  type: string;
  coins_change: number;
  amount: number | null;
  created_at: string;
  reference_id: string | null;
}

interface PhoneUnlock {
  id: string;
  requirement_id: string;
  unlock_cost: number;
  created_at: string;
  revoked: boolean;
}

const TutorDashboard = () => {
  const navigate = useNavigate();
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const [requirements, setRequirements] = useState<StudentRequirement[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [unlocks, setUnlocks] = useState<PhoneUnlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [unlocking, setUnlocking] = useState<string | null>(null);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [selectedRequirement, setSelectedRequirement] = useState<StudentRequirement | null>(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [maxRateFilter, setMaxRateFilter] = useState("");

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth/tutor");
      return;
    }
    fetchTutorData(session.user.id);
  };

  const fetchTutorData = async (userId: string) => {
    try {
      const { data: tutorData, error: tutorError } = await supabase
        .from("tutors")
        .select("*")
        .eq("id", userId)
        .single();

      if (tutorError) throw tutorError;
      setTutor(tutorData);

      await Promise.all([
        fetchRequirements(),
        fetchTransactions(userId),
        fetchUnlocks(userId)
      ]);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRequirements = async () => {
    const { data, error } = await supabase
      .from("student_requirements")
      .select("*")
      .eq("approved", true)
      .eq("closed", false)
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error fetching requirements",
        description: error.message,
        variant: "destructive",
      });
      return;
    }
    setRequirements(data || []);
  };

  const fetchTransactions = async (userId: string) => {
    const { data, error } = await supabase
      .from("coin_transactions")
      .select("*")
      .eq("tutor_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("Error fetching transactions:", error);
      return;
    }
    setTransactions(data || []);
  };

  const fetchUnlocks = async (userId: string) => {
    const { data, error } = await supabase
      .from("phone_unlocks")
      .select("*")
      .eq("tutor_id", userId)
      .eq("revoked", false);

    if (error) {
      console.error("Error fetching unlocks:", error);
      return;
    }
    setUnlocks(data || []);
  };

  const handleUnlockClick = (requirement: StudentRequirement) => {
    if (!tutor) return;

    if (!tutor.is_approved || !tutor.phone_verified_by_admin) {
      toast({
        title: "Account Not Approved",
        description: "Your account must be approved and phone verified by admin before unlocking contacts.",
        variant: "destructive",
      });
      return;
    }

    if (tutor.paid_coins < 20 && tutor.free_coins < 20) {
      toast({
        title: "Insufficient Coins",
        description: "You need at least 20 coins to unlock a contact. Please purchase more coins.",
        variant: "destructive",
      });
      // TODO: Navigate to buy coins page
      return;
    }

    setSelectedRequirement(requirement);
    setShowUnlockDialog(true);
  };

  const confirmUnlock = async () => {
    if (!selectedRequirement || !tutor) return;

    setUnlocking(selectedRequirement.id);
    setShowUnlockDialog(false);

    try {
      // Check if already unlocked
      const alreadyUnlocked = unlocks.some(
        (u) => u.requirement_id === selectedRequirement.id
      );

      if (alreadyUnlocked) {
        toast({
          title: "Already Unlocked",
          description: "You have already unlocked this contact.",
        });
        setUnlocking(null);
        return;
      }

      // Call edge function to handle unlock (atomic operation)
      const { data, error } = await supabase.functions.invoke("unlock-contact", {
        body: { requirement_id: selectedRequirement.id },
      });

      if (error) throw error;

      if (!data.success) {
        throw new Error(data.error || "Failed to unlock contact");
      }

      // Refresh data
      await fetchTutorData(tutor.id);

      // Fetch the unlocked contact details
      const { data: unlockedReq, error: fetchError } = await supabase
        .from("student_requirements")
        .select("phone, email")
        .eq("id", selectedRequirement.id)
        .single();

      if (fetchError) throw fetchError;

      toast({
        title: "Contact Unlocked!",
        description: `Phone: ${unlockedReq.phone} | Email: ${unlockedReq.email}`,
      });

      // Update the requirement in state with contact info
      setRequirements((prev) =>
        prev.map((req) =>
          req.id === selectedRequirement.id
            ? { ...req, phone: unlockedReq.phone, email: unlockedReq.email }
            : req
        )
      );
    } catch (error: any) {
      toast({
        title: "Unlock Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUnlocking(null);
    }
  };

  const isUnlocked = (requirementId: string) => {
    return unlocks.some((u) => u.requirement_id === requirementId);
  };

  const filteredRequirements = requirements.filter((req) => {
    const matchesSearch =
      searchQuery === "" ||
      req.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSubject =
      subjectFilter === "all" || req.subject === subjectFilter;

    const matchesClass = classFilter === "all" || req.class === classFilter;

    const matchesRate =
      maxRateFilter === "" || req.hourly_rate <= parseFloat(maxRateFilter);

    return matchesSearch && matchesSubject && matchesClass && matchesRate;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <Skeleton className="h-32 w-full mb-8" />
          <Skeleton className="h-96 w-full" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!tutor) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        {/* Coins Balance Card */}
        <Card className="mb-8 bg-gradient-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary-foreground">
              <Coins className="h-6 w-6" />
              Your Coins Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-lg text-primary-foreground/80">Paid Coins:</span>
                <span className="text-3xl font-bold text-primary-foreground">{tutor.paid_coins}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg text-primary-foreground/80">Free Coins:</span>
                <span className="text-3xl font-bold text-primary-foreground">{tutor.free_coins}</span>
              </div>
              {tutor.free_coins > 0 && tutor.free_coin_expiry_at && (
                <p className="text-sm text-primary-foreground/70">
                  Expires: {new Date(tutor.free_coin_expiry_at).toLocaleString()}
                </p>
              )}
              {tutor.free_coins === 0 && tutor.free_coins_available_at && (
                <p className="text-sm text-primary-foreground/70">
                  Renews at: 12:00 AM IST on {new Date(tutor.free_coins_available_at).toLocaleDateString()}
                </p>
              )}
            </div>
            <div className="flex gap-4">
              <Badge variant={tutor.is_approved ? "default" : "secondary"}>
                {tutor.is_approved ? "Approved" : "Pending Approval"}
              </Badge>
              <Badge
                variant={tutor.phone_verified_by_admin ? "default" : "secondary"}
              >
                {tutor.phone_verified_by_admin
                  ? "Phone Verified"
                  : "Phone Pending"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="requirements" className="space-y-6">
          <TabsList>
            <TabsTrigger value="requirements">Student Requirements</TabsTrigger>
            <TabsTrigger value="transactions">Transaction History</TabsTrigger>
          </TabsList>

          <TabsContent value="requirements" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Search & Filter</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4 flex-wrap">
                  <div className="flex-1 min-w-[200px]">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by name, subject..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="All Subjects" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Subjects</SelectItem>
                      <SelectItem value="Mathematics">Mathematics</SelectItem>
                      <SelectItem value="Physics">Physics</SelectItem>
                      <SelectItem value="Chemistry">Chemistry</SelectItem>
                      <SelectItem value="Biology">Biology</SelectItem>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Computer Science">Computer Science</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={classFilter} onValueChange={setClassFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="All Classes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Classes</SelectItem>
                      <SelectItem value="Class 6">Class 6</SelectItem>
                      <SelectItem value="Class 7">Class 7</SelectItem>
                      <SelectItem value="Class 8">Class 8</SelectItem>
                      <SelectItem value="Class 9">Class 9</SelectItem>
                      <SelectItem value="Class 10">Class 10</SelectItem>
                      <SelectItem value="Class 11">Class 11</SelectItem>
                      <SelectItem value="Class 12">Class 12</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    placeholder="Max ₹/hour"
                    value={maxRateFilter}
                    onChange={(e) => setMaxRateFilter(e.target.value)}
                    className="w-[150px]"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Requirements List */}
            <div className="grid gap-6">
              {filteredRequirements.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center text-muted-foreground">
                    No student requirements found matching your filters.
                  </CardContent>
                </Card>
              ) : (
                filteredRequirements.map((req) => {
                  const unlocked = isUnlocked(req.id);
                  return (
                    <Card key={req.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle>{req.subject} - {req.class}</CardTitle>
                            <CardDescription>
                              {unlocked ? req.name : "Student Name Hidden"}
                            </CardDescription>
                          </div>
                          <Badge>₹{req.hourly_rate}/hour</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-sm">{req.description}</p>
                        {req.preferred_time && (
                          <p className="text-sm text-muted-foreground">
                            Preferred Time: {req.preferred_time}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {req.unlock_count} tutors have unlocked this contact
                        </p>

                        {unlocked ? (
                          <div className="space-y-2 p-4 bg-muted rounded-lg">
                            <p className="font-semibold text-sm">Contact Details:</p>
                            <p className="text-sm">📧 Email: {req.email}</p>
                            <p className="text-sm">📱 Phone: {req.phone}</p>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                window.open(
                                  `https://wa.me/${req.phone?.replace(/\D/g, "")}`,
                                  "_blank"
                                )
                              }
                            >
                              <ExternalLink className="h-4 w-4 mr-2" />
                              WhatsApp
                            </Button>
                          </div>
                        ) : (
                          <Button
                            onClick={() => handleUnlockClick(req)}
                            disabled={unlocking === req.id || req.unlock_count >= 10}
                          >
                            {unlocking === req.id ? (
                              "Unlocking..."
                            ) : req.unlock_count >= 10 ? (
                              "Fully Unlocked (Limit Reached)"
                            ) : (
                              <>
                                <Unlock className="h-4 w-4 mr-2" />
                                Unlock Contact (20 Coins)
                              </>
                            )}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="transactions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>
                  View all your coin transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No transactions yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {transactions.map((txn) => (
                      <div
                        key={txn.id}
                        className="flex justify-between items-center p-4 border rounded-lg"
                      >
                        <div>
                          <p className="font-semibold capitalize">{txn.type}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(txn.created_at).toLocaleString()}
                          </p>
                          {txn.reference_id && (
                            <p className="text-xs text-muted-foreground">
                              Ref: {txn.reference_id.substring(0, 8)}...
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p
                            className={`text-lg font-bold ${
                              txn.coins_change > 0
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {txn.coins_change > 0 ? "+" : ""}
                            {txn.coins_change}
                          </p>
                          {txn.amount && (
                            <p className="text-sm text-muted-foreground">
                              ₹{txn.amount}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />

      {/* Unlock Confirmation Dialog */}
      <AlertDialog open={showUnlockDialog} onOpenChange={setShowUnlockDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unlock Student Contact?</AlertDialogTitle>
            <AlertDialogDescription>
              This will deduct 20 coins from your balance and reveal the student's
              phone number and email address.
              <br />
              <br />
              <strong>Student:</strong> {selectedRequirement?.subject} -{" "}
              {selectedRequirement?.class}
              <br />
              <strong>Rate:</strong> ₹{selectedRequirement?.hourly_rate}/hour
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmUnlock}>
              Unlock (20 Coins)
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TutorDashboard;
