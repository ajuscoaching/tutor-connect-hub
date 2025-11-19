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
import { useToast } from "@/hooks/use-toast";
import { Search, CheckCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Requirement {
  id: string;
  name: string;
  subject: string;
  class: string;
  hourly_rate: number;
  email_verified: boolean;
  approved: boolean;
  closed: boolean;
  unlock_count: number;
  created_at: string;
}

export default function AdminRequirements() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [filteredRequirements, setFilteredRequirements] = useState<
    Requirement[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequirement, setSelectedRequirement] =
    useState<Requirement | null>(null);
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [updateForm, setUpdateForm] = useState({
    approved: false,
    closed: false,
    closedReason: "",
    reason: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    loadRequirements();
  }, []);

  useEffect(() => {
    filterRequirements();
  }, [searchTerm, requirements]);

  const loadRequirements = async () => {
    try {
      const { data, error } = await supabase
        .from("student_requirements")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRequirements(data || []);
      setFilteredRequirements(data || []);
    } catch (error) {
      console.error("Error loading requirements:", error);
      toast({
        title: "Error",
        description: "Failed to load requirements",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterRequirements = () => {
    if (!searchTerm) {
      setFilteredRequirements(requirements);
      return;
    }

    const filtered = requirements.filter(
      (req) =>
        req.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.class.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredRequirements(filtered);
  };

  const handleUpdateRequirement = async () => {
    if (!selectedRequirement) return;

    try {
      const { error } = await supabase.rpc("admin_update_requirement", {
        p_requirement_id: selectedRequirement.id,
        p_approved: updateForm.approved,
        p_closed: updateForm.closed,
        p_closed_reason: updateForm.closedReason || null,
        p_reason: updateForm.reason,
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Requirement updated successfully",
      });

      setShowUpdateDialog(false);
      loadRequirements();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update requirement",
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
          <h1 className="text-3xl font-bold">Requirements Management</h1>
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
                placeholder="Search by name, subject, or class..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Requirements Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              All Requirements ({filteredRequirements.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Unlocks</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequirements.map((req) => (
                  <TableRow key={req.id}>
                    <TableCell className="font-medium">{req.name}</TableCell>
                    <TableCell>{req.subject}</TableCell>
                    <TableCell>{req.class}</TableCell>
                    <TableCell>₹{req.hourly_rate}/hr</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {req.approved ? (
                          <Badge variant="default">Approved</Badge>
                        ) : (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                        {req.closed && (
                          <Badge variant="destructive">Closed</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{req.unlock_count}/10</TableCell>
                    <TableCell>
                      {new Date(req.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedRequirement(req);
                          setUpdateForm({
                            approved: req.approved,
                            closed: req.closed,
                            closedReason: "",
                            reason: "",
                          });
                          setShowUpdateDialog(true);
                        }}
                      >
                        Manage
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Update Dialog */}
        <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Manage Requirement</DialogTitle>
              <DialogDescription>
                Update requirement approval and status
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="approved"
                  checked={updateForm.approved}
                  onChange={(e) =>
                    setUpdateForm({ ...updateForm, approved: e.target.checked })
                  }
                />
                <Label htmlFor="approved">Approved</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="closed"
                  checked={updateForm.closed}
                  onChange={(e) =>
                    setUpdateForm({ ...updateForm, closed: e.target.checked })
                  }
                />
                <Label htmlFor="closed">Closed</Label>
              </div>
              {updateForm.closed && (
                <div>
                  <Label htmlFor="closedReason">Closed Reason</Label>
                  <Input
                    id="closedReason"
                    value={updateForm.closedReason}
                    onChange={(e) =>
                      setUpdateForm({
                        ...updateForm,
                        closedReason: e.target.value,
                      })
                    }
                    placeholder="Enter reason for closing"
                  />
                </div>
              )}
              <div>
                <Label htmlFor="reason">Admin Notes</Label>
                <Input
                  id="reason"
                  value={updateForm.reason}
                  onChange={(e) =>
                    setUpdateForm({ ...updateForm, reason: e.target.value })
                  }
                  placeholder="Enter notes for this action"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowUpdateDialog(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleUpdateRequirement}>Update</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
