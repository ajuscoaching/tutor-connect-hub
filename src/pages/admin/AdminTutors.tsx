import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Search, CheckCircle, XCircle, Coins } from "lucide-react";

interface Tutor {
  id: string;
  name: string;
  email: string;
  phone: string;
  email_verified: boolean;
  phone_verified_by_admin: boolean;
  is_approved: boolean;
  paid_coins: number;
  free_coins: number;
  created_at: string;
}

export default function AdminTutors() {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [filteredTutors, setFilteredTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showGrantCoinsDialog, setShowGrantCoinsDialog] = useState(false);
  const [approveForm, setApproveForm] = useState({
    phoneVerified: false,
    setApproved: false,
    reason: "",
  });
  const [grantCoinsForm, setGrantCoinsForm] = useState({
    paidCoins: 0,
    freeCoins: 0,
    reason: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    loadTutors();
  }, []);

  useEffect(() => {
    filterTutors();
  }, [searchTerm, tutors]);

  const loadTutors = async () => {
    try {
      const { data, error } = await supabase
        .from("tutors")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTutors(data || []);
      setFilteredTutors(data || []);
    } catch (error) {
      console.error("Error loading tutors:", error);
      toast({
        title: "Error",
        description: "Failed to load tutors",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterTutors = () => {
    if (!searchTerm) {
      setFilteredTutors(tutors);
      return;
    }

    const filtered = tutors.filter(
      (tutor) =>
        tutor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tutor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tutor.phone.includes(searchTerm)
    );
    setFilteredTutors(filtered);
  };

  const handleApproveTutor = async () => {
    if (!selectedTutor) return;

    try {
      const { error } = await supabase.rpc("admin_approve_tutor", {
        p_tutor_id: selectedTutor.id,
        p_phone_verified: approveForm.phoneVerified,
        p_set_approved: approveForm.setApproved,
        p_admin_reason: approveForm.reason,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Tutor status updated successfully",
      });

      setShowApproveDialog(false);
      loadTutors();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update tutor",
        variant: "destructive",
      });
    }
  };

  const handleGrantCoins = async () => {
    if (!selectedTutor) return;

    try {
      const { error } = await supabase.rpc("admin_grant_coins", {
        p_tutor_id: selectedTutor.id,
        p_paid_coins: grantCoinsForm.paidCoins,
        p_free_coins: grantCoinsForm.freeCoins,
        p_reason: grantCoinsForm.reason,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Coins granted successfully",
      });

      setShowGrantCoinsDialog(false);
      setGrantCoinsForm({ paidCoins: 0, freeCoins: 0, reason: "" });
      loadTutors();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to grant coins",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div>Loading...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Tutors Management</h1>
        </div>

        {/* Search */}
        <Card>
          <CardHeader>
            <CardTitle>Search & Filter</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Tutors Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Tutors ({filteredTutors.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Verified</TableHead>
                  <TableHead>Approved</TableHead>
                  <TableHead>Coins (P/F)</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTutors.map((tutor) => (
                  <TableRow key={tutor.id}>
                    <TableCell className="font-medium">{tutor.name}</TableCell>
                    <TableCell>{tutor.email}</TableCell>
                    <TableCell>{tutor.phone}</TableCell>
                    <TableCell>
                      {tutor.phone_verified_by_admin ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </TableCell>
                    <TableCell>
                      {tutor.is_approved ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </TableCell>
                    <TableCell>
                      {tutor.paid_coins} / {tutor.free_coins}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedTutor(tutor);
                            setApproveForm({
                              phoneVerified: tutor.phone_verified_by_admin,
                              setApproved: tutor.is_approved,
                              reason: "",
                            });
                            setShowApproveDialog(true);
                          }}
                        >
                          Manage
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedTutor(tutor);
                            setShowGrantCoinsDialog(true);
                          }}
                        >
                          <Coins className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Approve Dialog */}
        <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Manage Tutor</DialogTitle>
              <DialogDescription>
                Update tutor verification and approval status
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="phoneVerified"
                  checked={approveForm.phoneVerified}
                  onCheckedChange={(checked) =>
                    setApproveForm({
                      ...approveForm,
                      phoneVerified: checked as boolean,
                    })
                  }
                />
                <Label htmlFor="phoneVerified">Phone Verified</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="setApproved"
                  checked={approveForm.setApproved}
                  onCheckedChange={(checked) =>
                    setApproveForm({
                      ...approveForm,
                      setApproved: checked as boolean,
                    })
                  }
                />
                <Label htmlFor="setApproved">Approved</Label>
              </div>
              <div>
                <Label htmlFor="reason">Reason (optional)</Label>
                <Input
                  id="reason"
                  value={approveForm.reason}
                  onChange={(e) =>
                    setApproveForm({ ...approveForm, reason: e.target.value })
                  }
                  placeholder="Enter reason for this action"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowApproveDialog(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleApproveTutor}>Update</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Grant Coins Dialog */}
        <Dialog
          open={showGrantCoinsDialog}
          onOpenChange={setShowGrantCoinsDialog}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Grant Coins</DialogTitle>
              <DialogDescription>
                Manually grant paid or free coins to tutor
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="paidCoins">Paid Coins</Label>
                <Input
                  id="paidCoins"
                  type="number"
                  min="0"
                  value={grantCoinsForm.paidCoins}
                  onChange={(e) =>
                    setGrantCoinsForm({
                      ...grantCoinsForm,
                      paidCoins: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="freeCoins">Free Coins (max 20)</Label>
                <Input
                  id="freeCoins"
                  type="number"
                  min="0"
                  max="20"
                  value={grantCoinsForm.freeCoins}
                  onChange={(e) =>
                    setGrantCoinsForm({
                      ...grantCoinsForm,
                      freeCoins: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="grantReason">Reason</Label>
                <Input
                  id="grantReason"
                  value={grantCoinsForm.reason}
                  onChange={(e) =>
                    setGrantCoinsForm({
                      ...grantCoinsForm,
                      reason: e.target.value,
                    })
                  }
                  placeholder="Enter reason for granting coins"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowGrantCoinsDialog(false);
                  setGrantCoinsForm({ paidCoins: 0, freeCoins: 0, reason: "" });
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleGrantCoins}>Grant Coins</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
