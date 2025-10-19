import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Heart, MapPin, Phone, Calendar, Package } from "lucide-react";
import type { NGO, Donation, InventoryItem } from "@shared/schema";
import { getCategoryIconComponent, capitalize } from "@/lib/utils";
import { format } from "date-fns";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import donationImage from "@assets/generated_images/Donation_charity_illustration_a6c711fd.png";

export default function Donations() {
  const [selectedNGO, setSelectedNGO] = useState<NGO | null>(null);
  const [selectedItem, setSelectedItem] = useState<string>("");
  const [donationQuantity, setDonationQuantity] = useState(1);
  const { toast } = useToast();

  const { data: ngos, isLoading: ngosLoading } = useQuery<NGO[]>({
    queryKey: ["/api/ngos"],
  });

  const { data: donations, isLoading: donationsLoading } = useQuery<Donation[]>({
    queryKey: ["/api/donations"],
  });

  const { data: items } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const donateMutation = useMutation({
    mutationFn: async (data: { itemId: string; ngoId: string; quantity: number }) => {
      const item = items?.find(i => i.id === data.itemId);
      const ngo = ngos?.find(n => n.id === data.ngoId);
      if (!item || !ngo) throw new Error("Item or NGO not found");

      await apiRequest("POST", "/api/donations", {
        itemName: item.name,
        quantity: data.quantity,
        category: item.category,
        ngoName: ngo.name,
        ngoLocation: ngo.location,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/donations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Donation recorded",
        description: "Thank you for making a difference!",
      });
      setSelectedNGO(null);
      setSelectedItem("");
      setDonationQuantity(1);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record donation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDonate = () => {
    if (selectedNGO && selectedItem) {
      donateMutation.mutate({
        itemId: selectedItem,
        ngoId: selectedNGO.id,
        quantity: donationQuantity,
      });
    }
  };

  const availableItems = items?.filter(item => {
    if (!selectedNGO) return true;
    return selectedNGO.acceptedCategories.includes(item.category as any);
  }) || [];

  if (ngosLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading NGOs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Donations</h1>
        <p className="text-muted-foreground">Donate food to local NGOs and reduce waste</p>
      </div>

      {/* Hero Section */}
      <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-background">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1 space-y-4">
              <h2 className="text-2xl font-bold">Make a Difference Today</h2>
              <p className="text-muted-foreground">
                Your food donations help feed those in need and reduce food waste. Connect with local NGOs and make an impact in your community.
              </p>
              <div className="flex gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-primary" />
                  <span>{donations?.length || 0} donations made</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{ngos?.length || 0} NGOs nearby</span>
                </div>
              </div>
            </div>
            <div className="w-48 h-48">
              <img src={donationImage} alt="Donation" className="w-full h-full object-contain" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* NGO List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Nearby NGOs</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ngos?.map((ngo) => (
            <Card key={ngo.id} className="hover-elevate" data-testid={`card-ngo-${ngo.id}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-primary" />
                  {ngo.name}
                </CardTitle>
                <CardDescription className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4" />
                    {ngo.location} ({ngo.distance} km away)
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4" />
                    {ngo.contact}
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Accepts:</p>
                  <div className="flex flex-wrap gap-2">
                    {ngo.acceptedCategories.slice(0, 4).map((cat) => {
                      const IconComponent = getCategoryIconComponent(cat);
                      return (
                        <Badge key={cat} variant="secondary" className="text-xs flex items-center gap-1">
                          <IconComponent className="h-3 w-3" />
                          <span>{capitalize(cat)}</span>
                        </Badge>
                      );
                    })}
                    {ngo.acceptedCategories.length > 4 && (
                      <Badge variant="secondary" className="text-xs">
                        +{ngo.acceptedCategories.length - 4} more
                      </Badge>
                    )}
                  </div>
                </div>
                <Button
                  className="w-full"
                  onClick={() => setSelectedNGO(ngo)}
                  data-testid={`button-donate-${ngo.id}`}
                >
                  Donate Items
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Donation History */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Donation History</h2>
        {donations && donations.length > 0 ? (
          <div className="space-y-3">
            {donations.slice(0, 10).map((donation) => (
              <Card key={donation.id} data-testid={`donation-${donation.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full">
                        <Heart className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{donation.itemName}</p>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          {(() => {
                            const IconComponent = getCategoryIconComponent(donation.category as any);
                            return <IconComponent className="h-3.5 w-3.5" />;
                          })()}
                          <span>{capitalize(donation.category)} • Qty: {donation.quantity}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Donated to {donation.ngoName}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {format(new Date(donation.donatedAt), "MMM dd, yyyy")}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <Package className="h-16 w-16 text-muted-foreground/50" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">No Donations Yet</h3>
                <p className="text-muted-foreground">
                  Start donating to help your community and reduce food waste.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Donation Dialog */}
      <Dialog open={selectedNGO !== null} onOpenChange={(open) => !open && setSelectedNGO(null)}>
        <DialogContent data-testid="dialog-donate">
          <DialogHeader>
            <DialogTitle>Donate to {selectedNGO?.name}</DialogTitle>
            <DialogDescription>
              Select an item from your inventory to donate
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="item">Select Item</Label>
              <Select value={selectedItem} onValueChange={setSelectedItem}>
                <SelectTrigger id="item" data-testid="select-donation-item">
                  <SelectValue placeholder="Choose an item" />
                </SelectTrigger>
                <SelectContent>
                  {availableItems.map((item) => {
                    const IconComponent = getCategoryIconComponent(item.category as any);
                    return (
                      <SelectItem key={item.id} value={item.id}>
                        <div className="flex items-center gap-2">
                          <IconComponent className="h-4 w-4" />
                          <span>{item.name} (Qty: {item.quantity})</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                max={items?.find(i => i.id === selectedItem)?.quantity || 1}
                value={donationQuantity}
                onChange={(e) => setDonationQuantity(parseInt(e.target.value))}
                data-testid="input-donation-quantity"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedNGO(null)} data-testid="button-cancel-donate">
              Cancel
            </Button>
            <Button
              onClick={handleDonate}
              disabled={!selectedItem || donateMutation.isPending}
              data-testid="button-confirm-donate"
            >
              {donateMutation.isPending ? "Donating..." : "Confirm Donation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
