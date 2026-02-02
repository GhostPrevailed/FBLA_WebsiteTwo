import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { 
  CheckCircle, 
  XCircle, 
  Eye, 
  Package, 
  ClipboardList, 
  Loader2,
  MapPin,
  Calendar,
  Mail,
  Phone,
  User,
  FileText,
  ShieldX,
  Search as SearchIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

interface FoundItem {
  id: string;
  title: string;
  description: string | null;
  location_found: string;
  date_found: string;
  image_url: string | null;
  status: "pending" | "approved" | "claimed" | "expired";
  reporter_name: string;
  reporter_email: string;
  reporter_phone: string | null;
  created_at: string;
  categories?: { name: string } | null;
}

interface LostItem {
  id: string;
  title: string;
  description: string | null;
  location_lost: string;
  date_lost: string;
  image_url: string | null;
  status: "pending" | "approved" | "claimed" | "expired";
  reporter_name: string;
  reporter_email: string;
  reporter_phone: string | null;
  created_at: string;
  categories?: { name: string } | null;
}

interface Claim {
  id: string;
  item_id: string;
  claimant_name: string;
  claimant_email: string;
  claimant_phone: string | null;
  description: string;
  proof_of_ownership: string | null;
  status: string;
  created_at: string;
  found_items?: { title: string } | null;
}

const statusConfig = {
  pending: { label: "Pending", className: "bg-warning/10 text-warning border-warning/20" },
  approved: { label: "Approved", className: "bg-success/10 text-success border-success/20" },
  claimed: { label: "Claimed", className: "bg-primary/10 text-primary border-primary/20" },
  expired: { label: "Expired", className: "bg-muted text-muted-foreground border-muted" },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedItem, setSelectedItem] = useState<FoundItem | null>(null);
  const [selectedLostItem, setSelectedLostItem] = useState<LostItem | null>(null);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);

  // Redirect if not authenticated or not admin (only after loading completes)
  useEffect(() => {
    // Wait until auth is fully loaded before making redirect decision
    if (authLoading) return;
    if (!user || !isAdmin) {
      navigate('/auth', { replace: true });
    }
  }, [user, isAdmin, authLoading, navigate]);

  // Fetch all found items (including pending for admin)
  const { data: allItems, isLoading: itemsLoading } = useQuery({
    queryKey: ["admin-items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("found_items")
        .select(`*, categories(name)`)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as FoundItem[];
    },
    enabled: !!user && isAdmin,
  });

  // Fetch all lost items
  const { data: allLostItems, isLoading: lostItemsLoading } = useQuery({
    queryKey: ["admin-lost-items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lost_items")
        .select(`*, categories(name)`)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as LostItem[];
    },
    enabled: !!user && isAdmin,
  });

  // Fetch all claims
  const { data: allClaims, isLoading: claimsLoading } = useQuery({
    queryKey: ["admin-claims"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("claims")
        .select(`*, found_items(title)`)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Claim[];
    },
    enabled: !!user && isAdmin,
  });

  // Update found item status mutation
  const updateItemStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("found_items")
        .update({ status: status as "pending" | "approved" | "claimed" | "expired" })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-items"] });
      queryClient.invalidateQueries({ queryKey: ["found-items"] });
      queryClient.invalidateQueries({ queryKey: ["recent-items"] });
      queryClient.invalidateQueries({ queryKey: ["item-stats"] });
      toast({ title: "Item status updated" });
      setSelectedItem(null);
    },
    onError: () => {
      toast({ title: "Error updating status", variant: "destructive" });
    },
  });

  // Update lost item status mutation
  const updateLostItemStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("lost_items")
        .update({ status: status as "pending" | "approved" | "claimed" | "expired" })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-lost-items"] });
      queryClient.invalidateQueries({ queryKey: ["lost-items"] });
      queryClient.invalidateQueries({ queryKey: ["recent-lost-items"] });
      queryClient.invalidateQueries({ queryKey: ["item-stats"] });
      toast({ title: "Lost item status updated" });
      setSelectedLostItem(null);
    },
    onError: () => {
      toast({ title: "Error updating status", variant: "destructive" });
    },
  });

  // Update claim status mutation
  const updateClaimStatus = useMutation({
    mutationFn: async ({ id, status, itemId }: { id: string; status: string; itemId?: string }) => {
      const { error } = await supabase
        .from("claims")
        .update({ status })
        .eq("id", id);

      if (error) throw error;

      // If claim is approved, mark item as claimed
      if (status === "approved" && itemId) {
        const { error: itemError } = await supabase
          .from("found_items")
          .update({ status: "claimed" })
          .eq("id", itemId);

        if (itemError) throw itemError;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-claims"] });
      queryClient.invalidateQueries({ queryKey: ["admin-items"] });
      queryClient.invalidateQueries({ queryKey: ["found-items"] });
      queryClient.invalidateQueries({ queryKey: ["item-stats"] });
      toast({ title: "Claim status updated" });
      setSelectedClaim(null);
    },
    onError: () => {
      toast({ title: "Error updating claim", variant: "destructive" });
    },
  });

  const pendingItems = allItems?.filter((i) => i.status === "pending") || [];
  const pendingLostItems = allLostItems?.filter((i) => i.status === "pending") || [];
  const pendingClaims = allClaims?.filter((c) => c.status === "pending") || [];

  // Show loading while checking auth
  if (authLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  // Show access denied if not admin
  if (!user || !isAdmin) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <ShieldX className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            You need admin privileges to access this page.
          </p>
          <Button onClick={() => navigate('/auth')}>
            Sign In as Admin
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8 md:py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Manage found items and claims
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Package className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <div className="font-display text-2xl font-bold">{pendingItems.length}</div>
                  <div className="text-sm text-muted-foreground">Pending Items</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <ClipboardList className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="font-display text-2xl font-bold">{pendingClaims.length}</div>
                  <div className="text-sm text-muted-foreground">Pending Claims</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-success" />
                </div>
                <div>
                  <div className="font-display text-2xl font-bold">
                    {allItems?.filter((i) => i.status === "approved").length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Active Items</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                  <Package className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <div className="font-display text-2xl font-bold">
                    {allItems?.filter((i) => i.status === "claimed").length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Claimed Items</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="items" className="space-y-6">
          <TabsList>
            <TabsTrigger value="items" className="relative">
              Found Items
              {pendingItems.length > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-warning text-warning-foreground text-xs flex items-center justify-center">
                  {pendingItems.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="lost-items" className="relative">
              Lost Items
              {pendingLostItems.length > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-warning text-warning-foreground text-xs flex items-center justify-center">
                  {pendingLostItems.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="claims" className="relative">
              Claims
              {pendingClaims.length > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-warning text-warning-foreground text-xs flex items-center justify-center">
                  {pendingClaims.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="items">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="font-display">Found Items</CardTitle>
                <CardDescription>Review and manage reported items</CardDescription>
              </CardHeader>
              <CardContent>
                {itemsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : allItems && allItems.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Date Found</TableHead>
                          <TableHead>Reporter</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.title}</TableCell>
                            <TableCell className="text-muted-foreground">{item.location_found}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(item.date_found), "MMM d, yyyy")}
                            </TableCell>
                            <TableCell className="text-muted-foreground">{item.reporter_name}</TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={cn("border", statusConfig[item.status].className)}
                              >
                                {statusConfig[item.status].label}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedItem(item)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No items found
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="lost-items">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="font-display">Lost Items</CardTitle>
                <CardDescription>Review and manage reported lost items</CardDescription>
              </CardHeader>
              <CardContent>
                {lostItemsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : allLostItems && allLostItems.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Date Lost</TableHead>
                          <TableHead>Reporter</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allLostItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.title}</TableCell>
                            <TableCell className="text-muted-foreground">{item.location_lost}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(item.date_lost), "MMM d, yyyy")}
                            </TableCell>
                            <TableCell className="text-muted-foreground">{item.reporter_name}</TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={cn("border", statusConfig[item.status].className)}
                              >
                                {statusConfig[item.status].label}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedLostItem(item)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No lost items found
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="claims">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="font-display">Claims</CardTitle>
                <CardDescription>Review and process item claims</CardDescription>
              </CardHeader>
              <CardContent>
                {claimsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : allClaims && allClaims.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead>Claimant</TableHead>
                          <TableHead>Submitted</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allClaims.map((claim) => (
                          <TableRow key={claim.id}>
                            <TableCell className="font-medium">
                              {claim.found_items?.title || "Unknown Item"}
                            </TableCell>
                            <TableCell className="text-muted-foreground">{claim.claimant_name}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(claim.created_at), "MMM d, yyyy")}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={cn(
                                  "border",
                                  claim.status === "pending"
                                    ? "bg-warning/10 text-warning border-warning/20"
                                    : claim.status === "approved"
                                    ? "bg-success/10 text-success border-success/20"
                                    : "bg-destructive/10 text-destructive border-destructive/20"
                                )}
                              >
                                {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedClaim(claim)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No claims found
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Item Detail Modal */}
      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Item Details</DialogTitle>
            <DialogDescription>Review and manage this found item</DialogDescription>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-4">
              {selectedItem.image_url && (
                <img
                  src={selectedItem.image_url}
                  alt={selectedItem.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
              )}

              <div>
                <h3 className="font-display font-semibold text-lg">{selectedItem.title}</h3>
                <Badge
                  variant="outline"
                  className={cn("mt-2 border", statusConfig[selectedItem.status].className)}
                >
                  {statusConfig[selectedItem.status].label}
                </Badge>
              </div>

              {selectedItem.description && (
                <p className="text-muted-foreground text-sm">{selectedItem.description}</p>
              )}

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{selectedItem.location_found}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{format(new Date(selectedItem.date_found), "MMMM d, yyyy")}</span>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h4 className="font-medium mb-2">Reporter Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>{selectedItem.reporter_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>{selectedItem.reporter_email}</span>
                  </div>
                  {selectedItem.reporter_phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{selectedItem.reporter_phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                {selectedItem.status === "pending" && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => updateItemStatus.mutate({ id: selectedItem.id, status: "expired" })}
                      disabled={updateItemStatus.isPending}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                    <Button
                      onClick={() => updateItemStatus.mutate({ id: selectedItem.id, status: "approved" })}
                      disabled={updateItemStatus.isPending}
                      className="gradient-hero"
                    >
                      {updateItemStatus.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="h-4 w-4 mr-2" />
                      )}
                      Approve
                    </Button>
                  </>
                )}
                {selectedItem.status === "approved" && (
                  <Button
                    variant="outline"
                    onClick={() => updateItemStatus.mutate({ id: selectedItem.id, status: "claimed" })}
                    disabled={updateItemStatus.isPending}
                  >
                    Mark as Claimed
                  </Button>
                )}
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Claim Detail Modal */}
      <Dialog open={!!selectedClaim} onOpenChange={(open) => !open && setSelectedClaim(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Claim Details</DialogTitle>
            <DialogDescription>
              Review this claim for <span className="font-medium">{selectedClaim?.found_items?.title}</span>
            </DialogDescription>
          </DialogHeader>

          {selectedClaim && (
            <div className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>{selectedClaim.claimant_name}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>{selectedClaim.claimant_email}</span>
                </div>
                {selectedClaim.claimant_phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span>{selectedClaim.claimant_phone}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-border pt-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Item Description
                </h4>
                <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  {selectedClaim.description}
                </p>
              </div>

              {selectedClaim.proof_of_ownership && (
                <div>
                  <h4 className="font-medium mb-2">Proof of Ownership</h4>
                  <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                    {selectedClaim.proof_of_ownership}
                  </p>
                </div>
              )}

              <DialogFooter className="gap-2 sm:gap-0">
                {selectedClaim.status === "pending" && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() =>
                        updateClaimStatus.mutate({ id: selectedClaim.id, status: "rejected" })
                      }
                      disabled={updateClaimStatus.isPending}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                    <Button
                      onClick={() =>
                        updateClaimStatus.mutate({
                          id: selectedClaim.id,
                          status: "approved",
                          itemId: selectedClaim.item_id,
                        })
                      }
                      disabled={updateClaimStatus.isPending}
                      className="gradient-hero"
                    >
                      {updateClaimStatus.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="h-4 w-4 mr-2" />
                      )}
                      Approve Claim
                    </Button>
                  </>
                )}
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Lost Item Detail Modal */}
      <Dialog open={!!selectedLostItem} onOpenChange={(open) => !open && setSelectedLostItem(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Lost Item Details</DialogTitle>
            <DialogDescription>Review and manage this lost item report</DialogDescription>
          </DialogHeader>

          {selectedLostItem && (
            <div className="space-y-4">
              {selectedLostItem.image_url && (
                <img
                  src={selectedLostItem.image_url}
                  alt={selectedLostItem.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
              )}

              <div>
                <h3 className="font-display font-semibold text-lg">{selectedLostItem.title}</h3>
                <Badge
                  variant="outline"
                  className={cn("mt-2 border", statusConfig[selectedLostItem.status].className)}
                >
                  {statusConfig[selectedLostItem.status].label}
                </Badge>
              </div>

              {selectedLostItem.description && (
                <p className="text-muted-foreground text-sm">{selectedLostItem.description}</p>
              )}

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{selectedLostItem.location_lost}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{format(new Date(selectedLostItem.date_lost), "MMMM d, yyyy")}</span>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h4 className="font-medium mb-2">Reporter Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span>{selectedLostItem.reporter_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span>{selectedLostItem.reporter_email}</span>
                  </div>
                  {selectedLostItem.reporter_phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{selectedLostItem.reporter_phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                {selectedLostItem.status === "pending" && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => updateLostItemStatus.mutate({ id: selectedLostItem.id, status: "expired" })}
                      disabled={updateLostItemStatus.isPending}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                    <Button
                      onClick={() => updateLostItemStatus.mutate({ id: selectedLostItem.id, status: "approved" })}
                      disabled={updateLostItemStatus.isPending}
                      className="gradient-hero"
                    >
                      {updateLostItemStatus.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="h-4 w-4 mr-2" />
                      )}
                      Approve
                    </Button>
                  </>
                )}
                {selectedLostItem.status === "approved" && (
                  <Button
                    variant="outline"
                    onClick={() => updateLostItemStatus.mutate({ id: selectedLostItem.id, status: "claimed" })}
                    disabled={updateLostItemStatus.isPending}
                  >
                    Mark as Found
                  </Button>
                )}
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
