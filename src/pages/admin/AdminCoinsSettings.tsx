import { useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

export default function AdminCoinsSettings() {
  const [settings, setSettings] = useState({
    defaultFreeCoins: 20,
    freeCoinsExpiryDays: 3,
    renewalHoursAfterUse: 72,
    coinsPerUnlock: 20,
    autoApproveStudentPosts: true,
  });

  const [coinPackages, setCoinPackages] = useState([
    { coins: 20, price: 100 },
    { coins: 100, price: 450 },
    { coins: 200, price: 850 },
  ]);

  const { toast } = useToast();

  const handleSaveSettings = async () => {
    try {
      // In a real implementation, this would save to the database
      // For now, we'll just show a success message
      toast({
        title: "Settings Saved",
        description: "Coin system settings updated successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save settings",
        variant: "destructive",
      });
    }
  };

  const handleAddPackage = () => {
    setCoinPackages([...coinPackages, { coins: 0, price: 0 }]);
  };

  const handleUpdatePackage = (
    index: number,
    field: "coins" | "price",
    value: number
  ) => {
    const updated = [...coinPackages];
    updated[index][field] = value;
    setCoinPackages(updated);
  };

  const handleRemovePackage = (index: number) => {
    setCoinPackages(coinPackages.filter((_, i) => i !== index));
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Coin System Settings</h1>
        </div>

        {/* Core Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Core Coin Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="defaultFreeCoins">
                  Default Free Coins on Registration
                </Label>
                <Input
                  id="defaultFreeCoins"
                  type="number"
                  min="0"
                  value={settings.defaultFreeCoins}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      defaultFreeCoins: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="freeCoinsExpiryDays">
                  Free Coins Expiry (Days)
                </Label>
                <Input
                  id="freeCoinsExpiryDays"
                  type="number"
                  min="1"
                  value={settings.freeCoinsExpiryDays}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      freeCoinsExpiryDays: parseInt(e.target.value) || 3,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="renewalHoursAfterUse">
                  Renewal Hours After Use
                </Label>
                <Input
                  id="renewalHoursAfterUse"
                  type="number"
                  min="1"
                  value={settings.renewalHoursAfterUse}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      renewalHoursAfterUse: parseInt(e.target.value) || 72,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="coinsPerUnlock">Coins Per Unlock</Label>
                <Input
                  id="coinsPerUnlock"
                  type="number"
                  min="1"
                  value={settings.coinsPerUnlock}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      coinsPerUnlock: parseInt(e.target.value) || 20,
                    })
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="autoApprove">
                  Auto-Approve Student Posts
                </Label>
                <p className="text-sm text-muted-foreground">
                  Automatically approve new student requirement posts
                </p>
              </div>
              <Switch
                id="autoApprove"
                checked={settings.autoApproveStudentPosts}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, autoApproveStudentPosts: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Coin Packages */}
        <Card>
          <CardHeader>
            <CardTitle>Coin Packages (Razorpay)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {coinPackages.map((pkg, index) => (
              <div key={index} className="flex gap-4 items-end">
                <div className="flex-1">
                  <Label htmlFor={`coins-${index}`}>Coins</Label>
                  <Input
                    id={`coins-${index}`}
                    type="number"
                    min="0"
                    value={pkg.coins}
                    onChange={(e) =>
                      handleUpdatePackage(
                        index,
                        "coins",
                        parseInt(e.target.value) || 0
                      )
                    }
                  />
                </div>
                <div className="flex-1">
                  <Label htmlFor={`price-${index}`}>Price (₹)</Label>
                  <Input
                    id={`price-${index}`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={pkg.price}
                    onChange={(e) =>
                      handleUpdatePackage(
                        index,
                        "price",
                        parseFloat(e.target.value) || 0
                      )
                    }
                  />
                </div>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => handleRemovePackage(index)}
                >
                  ×
                </Button>
              </div>
            ))}
            <Button variant="outline" onClick={handleAddPackage}>
              Add Package
            </Button>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSaveSettings} size="lg">
            Save All Settings
          </Button>
        </div>

        {/* Info Box */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-2">Important Notes:</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>
                • Free coins are capped at {settings.defaultFreeCoins} and do
                not accumulate
              </li>
              <li>
                • Paid coins are always used before free coins during unlocks
              </li>
              <li>
                • Free coins renew at midnight IST after the renewal period
              </li>
              <li>• Changes to coin packages will affect future purchases</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
