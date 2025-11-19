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
import { useToast } from "@/hooks/use-toast";
import { RefreshCw } from "lucide-react";

export default function AdminSettings() {
  const [adminActions, setAdminActions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningCron, setRunningCron] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadAdminActions();
  }, []);

  const loadAdminActions = async () => {
    try {
      const { data, error } = await supabase
        .from("admin_actions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      setAdminActions(data || []);
    } catch (error) {
      console.error("Error loading admin actions:", error);
      toast({
        title: "Error",
        description: "Failed to load admin actions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRunCron = async () => {
    setRunningCron(true);
    try {
      // Call the renew-free-coins edge function
      const { data, error } = await supabase.functions.invoke(
        "renew-free-coins",
        {
          body: {},
        }
      );

      if (error) throw error;

      toast({
        title: "Success",
        description: "Free coin renewal job executed successfully",
      });

      // Reload admin actions to show the new entry
      loadAdminActions();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to run cron job",
        variant: "destructive",
      });
    } finally {
      setRunningCron(false);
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
          <h1 className="text-3xl font-bold">System Settings & Logs</h1>
        </div>

        {/* Manual Cron Trigger */}
        <Card>
          <CardHeader>
            <CardTitle>Manual Operations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Run Free Coin Renewal Job</h3>
                <p className="text-sm text-muted-foreground">
                  Manually trigger the free coin renewal process. This normally
                  runs daily at 12:00 AM IST.
                </p>
              </div>
              <Button
                onClick={handleRunCron}
                disabled={runningCron}
                variant="outline"
              >
                {runningCron ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Run Now
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Admin Actions Log */}
        <Card>
          <CardHeader>
            <CardTitle>Admin Actions Log</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action Type</TableHead>
                  <TableHead>Admin ID</TableHead>
                  <TableHead>Metadata</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {adminActions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      No admin actions recorded
                    </TableCell>
                  </TableRow>
                ) : (
                  adminActions.map((action) => (
                    <TableRow key={action.id}>
                      <TableCell className="font-medium">
                        {action.action_type}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {action.admin_id?.substring(0, 8)}...
                      </TableCell>
                      <TableCell>
                        <pre className="text-xs bg-muted p-2 rounded max-w-md overflow-x-auto">
                          {JSON.stringify(action.metadata, null, 2)}
                        </pre>
                      </TableCell>
                      <TableCell>
                        {new Date(action.created_at).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* System Info */}
        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="font-medium">Database:</span>
              <span>Supabase (PostgreSQL)</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Cron Job Schedule:</span>
              <span>Daily at 12:00 AM IST (18:30 UTC)</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Payment Gateway:</span>
              <span>Razorpay (India)</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
