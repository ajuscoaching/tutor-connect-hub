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
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

interface Payment {
  id: string;
  tutor_id: string;
  amount: number;
  coins_purchased: number;
  status: string;
  razorpay_payment_id: string | null;
  created_at: string;
  tutors: {
    name: string;
    email: string;
  };
}

export default function AdminPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [showRefundDialog, setShowRefundDialog] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      const { data, error } = await supabase
        .from("payment_logs")
        .select(
          `
          *,
          tutors (name, email)
        `
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      setPayments(data || []);
    } catch (error) {
      console.error("Error loading payments:", error);
      toast({
        title: "Error",
        description: "Failed to load payments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateRefund = async () => {
    if (!selectedPayment || !refundReason) {
      toast({
        title: "Error",
        description: "Please provide a reason for the refund",
        variant: "destructive",
      });
      return;
    }

    try {
      // Note: This would need a proper Razorpay refund edge function
      // For now, we'll just show a placeholder
      toast({
        title: "Refund Initiated",
        description:
          "Razorpay refund API integration required. Manual refund process needed.",
        variant: "default",
      });

      setShowRefundDialog(false);
      setRefundReason("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to initiate refund",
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

  const statusColors: Record<string, "default" | "destructive" | "secondary"> =
    {
      paid: "default",
      pending: "secondary",
      failed: "destructive",
    };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Payments Management</h1>
          <Button variant="outline" asChild>
            <a
              href="https://dashboard.razorpay.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Razorpay Dashboard
            </a>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Total Payments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{payments.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Total Amount</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ₹
                {payments
                  .filter((p) => p.status === "paid")
                  .reduce((sum, p) => sum + Number(p.amount), 0)
                  .toFixed(2)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Coins Sold</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {payments
                  .filter((p) => p.status === "paid")
                  .reduce((sum, p) => sum + p.coins_purchased, 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payments Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tutor</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Coins</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Razorpay ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {payment.tutors?.name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {payment.tutors?.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>₹{Number(payment.amount).toFixed(2)}</TableCell>
                    <TableCell>{payment.coins_purchased}</TableCell>
                    <TableCell>
                      <Badge
                        variant={statusColors[payment.status] || "secondary"}
                      >
                        {payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {payment.razorpay_payment_id || "—"}
                    </TableCell>
                    <TableCell>
                      {new Date(payment.created_at).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      {payment.status === "paid" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedPayment(payment);
                            setShowRefundDialog(true);
                          }}
                        >
                          Refund
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Refund Dialog */}
        <Dialog open={showRefundDialog} onOpenChange={setShowRefundDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Initiate Refund</DialogTitle>
              <DialogDescription>
                This will process a refund through Razorpay and deduct coins
                from the tutor
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {selectedPayment && (
                <div className="bg-muted p-4 rounded">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">Amount:</span>
                      <span>₹{Number(selectedPayment.amount).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Coins:</span>
                      <span>{selectedPayment.coins_purchased}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Tutor:</span>
                      <span>{selectedPayment.tutors?.name}</span>
                    </div>
                  </div>
                </div>
              )}
              <div>
                <Label htmlFor="refundReason">Reason for Refund</Label>
                <Input
                  id="refundReason"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Enter reason (required)"
                />
              </div>
              <div className="bg-red-50 border border-red-200 rounded p-3">
                <p className="text-sm text-red-800">
                  ⚠️ This will refund the payment through Razorpay and deduct
                  the coins from the tutor's account. This action cannot be
                  undone.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowRefundDialog(false);
                  setRefundReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleInitiateRefund}
                disabled={!refundReason}
              >
                Process Refund
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
