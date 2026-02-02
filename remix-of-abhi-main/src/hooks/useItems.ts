import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, getCategoryName, getCategoryIcon } from "@/constants/categories";

export interface FoundItem {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  location_found: string;
  date_found: string;
  image_url: string | null;
  status: "pending" | "approved" | "claimed" | "expired";
  reporter_name: string;
  reporter_email: string;
  reporter_phone: string | null;
  created_at: string;
  updated_at: string;
  categories?: {
    name: string;
    icon: string | null;
  } | null;
}

export interface LostItem {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  location_lost: string;
  date_lost: string;
  image_url: string | null;
  status: "pending" | "approved" | "claimed" | "expired";
  reporter_name: string;
  reporter_email: string;
  reporter_phone: string | null;
  created_at: string;
  updated_at: string;
  categories?: {
    name: string;
    icon: string | null;
  } | null;
}

export interface Category {
  id: string;
  name: string;
  icon: string | null;
}

// Use hardcoded categories instead of fetching from database
export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      // Return hardcoded categories
      return CATEGORIES;
    },
    staleTime: Infinity, // Never refetch since these are static
  });
}

// Helper to enrich items with category info from hardcoded list
function enrichWithCategory<T extends { category_id: string | null }>(
  items: T[]
): (T & { categories?: { name: string; icon: string | null } | null })[] {
  return items.map((item) => ({
    ...item,
    categories: item.category_id
      ? { name: getCategoryName(item.category_id) || "Unknown", icon: getCategoryIcon(item.category_id) || null }
      : null,
  }));
}

export function useFoundItems(searchQuery?: string, categoryId?: string) {
  return useQuery({
    queryKey: ["found-items", searchQuery, categoryId],
    queryFn: async () => {
      let query = supabase
        .from("found_items")
        .select("*")
        .order("created_at", { ascending: false });

      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,location_found.ilike.%${searchQuery}%`);
      }

      if (categoryId) {
        query = query.eq("category_id", categoryId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return enrichWithCategory(data) as FoundItem[];
    },
  });
}

export function useLostItems(searchQuery?: string, categoryId?: string) {
  return useQuery({
    queryKey: ["lost-items", searchQuery, categoryId],
    queryFn: async () => {
      let query = supabase
        .from("lost_items")
        .select("*")
        .order("created_at", { ascending: false });

      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,location_lost.ilike.%${searchQuery}%`);
      }

      if (categoryId) {
        query = query.eq("category_id", categoryId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return enrichWithCategory(data) as LostItem[];
    },
  });
}

export function useRecentItems(limit = 6) {
  return useQuery({
    queryKey: ["recent-items", limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("found_items")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return enrichWithCategory(data) as FoundItem[];
    },
  });
}

export function useRecentLostItems(limit = 6) {
  return useQuery({
    queryKey: ["recent-lost-items", limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lost_items")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return enrichWithCategory(data) as LostItem[];
    },
  });
}

export function useItemStats() {
  return useQuery({
    queryKey: ["item-stats"],
    queryFn: async () => {
      // Get count of found items
      const { count: totalItems, error: itemsError } = await supabase
        .from("found_items")
        .select("*", { count: "exact", head: true });

      if (itemsError) throw itemsError;

      // Get count of claimed found items  
      const { count: claimedItems, error: claimedError } = await supabase
        .from("found_items")
        .select("*", { count: "exact", head: true })
        .eq("status", "claimed");

      if (claimedError) throw claimedError;

      // Get count of lost items
      const { count: totalLostItems, error: lostError } = await supabase
        .from("lost_items")
        .select("*", { count: "exact", head: true });

      if (lostError) throw lostError;

      return {
        totalItems: totalItems || 0,
        claimedItems: claimedItems || 0,
        totalLostItems: totalLostItems || 0,
        successRate: totalItems ? Math.round(((claimedItems || 0) / totalItems) * 100) : 0,
      };
    },
  });
}
