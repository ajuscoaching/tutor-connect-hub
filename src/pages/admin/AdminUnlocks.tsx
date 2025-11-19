import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface Unlock {
  id: string;
  tutor_id: string;
  requirement_id: string;
  unlock_cost: number;
  revoked: boolean;
  created_at: string;
  tutors: {
    name: string;
    email: string;
  };
  student_requirements: {
    name: string;
    subject: string;
  };
}

export default function AdminUnlocks() {
  const [unlocks, setUnlocks] = useState<Unlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUnlock, setSelectedUnlock] = useState<Unlock | null>(null);
  const [showRevokeDialog, setShowRevokeDialog] = useState(false);
  const [revokeForm, setRevokeForm] = useState({
    reason: "",
    refund: false,
  });
  const { toast } = useToast();

  useEffect(() => {
    loadUnlocks();
  }, []);

  const loadUnlocks = async () => {
    try {
      const { data, error } = await supabase
        .from("phone_unlocks")
        .select(
          `
          *,
          tutors (name, email),
          student_requirements (name, subject)
        `
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      setUnlocks(data || []);
    } catch (error) {
      console.error("Error loading unlocks:", error);
      toast({
        title: "Error",
        description: "Failed to load unlocks",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeUnlock = async () => {
    if (!selectedUnlock) return;

    try {
      const { error } = await supabase.rpc("admin_revoke_unlock", {
        p_unlock_id: selectedUnlock.id,
        p_revoke_reason: revokeForm.reason,
        p_refund: revokeForm.refund,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Unlock revoked successfully",
      });

      setShowRevokeDialog(false);
      setRevokeForm({ reason: "", refund: false });
      loadUnlocks();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to revoke unlock",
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
          <h1 className="text-3xl font-bold">Unlocks Audit</h1>
        </div>

        {/* Unlocks Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Unlocks ({unlocks.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tutor</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unlocks.map((unlock) => (
                  <TableRow key={unlock.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {unlock.tutors?.name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {unlock.tutors?.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{unlock.student_requirements?.name}</TableCell>
                    <TableCell>
                      {unlock.student_requirements?.subject}
                    </TableCell>
                    <TableCell>{unlock.unlock_cost} coins</TableCell>
                    <TableCell>
                      {unlock.revoked ? (
                        <Badge variant="destructive">Revoked</Badge>
                      ) : (
                        <Badge variant="default">Active</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(unlock.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {!unlock.revoked && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSelectedUnlock(unlock);
                            setShowRevokeDialog(true);
                          }}
                        >
                          Revoke
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Revoke Dialog */}
        <Dialog open={showRevokeDialog} onOpenChange={setShowRevokeDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Revoke Unlock</DialogTitle>
              <DialogDescription>
                This will revoke the unlock and optionally refund coins to the
                tutor
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="revokeReason">Reason for Revocation</Label>
                <Input
                  id="revokeReason"
                  value={revokeForm.reason}
                  onChange={(e) =>
                    setRevokeForm({ ...revokeForm, reason: e.target.value })
                  }
                  placeholder="Enter reason (required)"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="refund"
                  checked={revokeForm.refund}
                  onCheckedChange={(checked) =>
                    setRevokeForm({
                      ...revokeForm,
                      refund: checked as boolean,
                    })
                  }
                />
                <Label htmlFor="refund">
                  Refund coins to tutor ({selectedUnlock?.unlock_cost} coins)
                </Label>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <p className="text-sm text-yellow-800">
                  ⚠️ This action cannot be undone. The tutor will lose access to
                  the student's contact information.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowRevokeDialog(false);
                  setRevokeForm({ reason: "", refund: false });
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleRevokeUnlock}
                disabled={!revokeForm.reason}
              >
                Revoke Unlock
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
