import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, Unlock, CreditCard } from "lucide-react";

interface Stats {
  totalTutors: number;
  pendingVerifications: number;
  activeRequirements: number;
  unlocksToday: number;
  paymentsToday: number;
  coinsOutstanding: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalTutors: 0,
    pendingVerifications: 0,
    activeRequirements: 0,
    unlocksToday: 0,
    paymentsToday: 0,
    coinsOutstanding: 0,
  });
  const [recentActions, setRecentActions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load stats
      const [tutorsRes, requirementsRes, unlocksRes, paymentsRes, coinsRes] =
        await Promise.all([
          supabase.from("tutors").select("*", { count: "exact", head: true }),
          supabase
            .from("student_requirements")
            .select("*", { count: "exact", head: true })
            .eq("closed", false)
            .eq("approved", true),
          supabase
            .from("phone_unlocks")
            .select("*", { count: "exact", head: true })
            .gte("created_at", new Date().toISOString().split("T")[0]),
          supabase
            .from("payment_logs")
            .select("*", { count: "exact", head: true })
            .gte("created_at", new Date().toISOString().split("T")[0]),
          supabase.from("tutors").select("paid_coins, free_coins"),
        ]);

      const pendingTutors = await supabase
        .from("tutors")
        .select("*", { count: "exact", head: true })
        .or("is_approved.eq.false,phone_verified_by_admin.eq.false");

      const totalCoins =
        coinsRes.data?.reduce(
          (sum, t) => sum + (t.paid_coins || 0) + (t.free_coins || 0),
          0
        ) || 0;

      setStats({
        totalTutors: tutorsRes.count || 0,
        pendingVerifications: pendingTutors.count || 0,
        activeRequirements: requirementsRes.count || 0,
        unlocksToday: unlocksRes.count || 0,
        paymentsToday: paymentsRes.count || 0,
        coinsOutstanding: totalCoins,
      });

      // Load recent actions
      const { data: actions } = await supabase
        .from("admin_actions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);

      setRecentActions(actions || []);
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div>Loading...</div>
      </AdminLayout>
    );
  }

  const statCards = [
    {
      title: "Total Tutors",
      value: stats.totalTutors,
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Pending Verifications",
      value: stats.pendingVerifications,
      icon: Users,
      color: "text-yellow-500",
    },
    {
      title: "Active Requirements",
      value: stats.activeRequirements,
      icon: FileText,
      color: "text-green-500",
    },
    {
      title: "Unlocks Today",
      value: stats.unlocksToday,
      icon: Unlock,
      color: "text-purple-500",
    },
    {
      title: "Payments Today",
      value: stats.paymentsToday,
      icon: CreditCard,
      color: "text-emerald-500",
    },
    {
      title: "Coins Outstanding",
      value: stats.coinsOutstanding,
      icon: CreditCard,
      color: "text-amber-500",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Admin Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActions.length === 0 ? (
                <p className="text-muted-foreground">No recent actions</p>
              ) : (
                recentActions.map((action) => (
                  <div
                    key={action.id}
                    className="flex justify-between items-start border-b pb-2"
                  >
                    <div>
                      <p className="font-medium">{action.action_type}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(action.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
