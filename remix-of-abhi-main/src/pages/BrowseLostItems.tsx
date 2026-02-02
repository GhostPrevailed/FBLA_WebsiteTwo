import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { LostItemCard } from "@/components/items/LostItemCard";
import { useLostItems, LostItem } from "@/hooks/useItems";
import { CATEGORIES } from "@/constants/categories";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Package, Loader2, X, AlertCircle, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BrowseLostItems() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();

  const { data: items, isLoading: itemsLoading } = useLostItems(searchQuery, selectedCategory);
  const categories = CATEGORIES;

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory(undefined);
  };

  const hasFilters = searchQuery || selectedCategory;

  return (
    <Layout>
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-orange-500/5 via-background to-background border-b border-border/50">
        <div className="absolute inset-0 pattern-dots opacity-30" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        
        <div className="container relative py-12 md:py-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-orange-600 text-sm font-medium mb-4">
              <AlertCircle className="h-4 w-4" />
              Lost Items Directory
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold">Browse Lost Items</h1>
            <p className="text-muted-foreground mt-3 text-lg">
              Help others find their belongings — if you've found something, check if someone is looking for it
            </p>
          </div>
        </div>
      </div>

      <div className="container py-8 md:py-12">
        {/* Search & Filters */}
        <div className="space-y-6 mb-10">
          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by item name, description, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-14 text-base rounded-2xl border-border/50 bg-card shadow-sm focus:shadow-md transition-shadow"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>Filter:</span>
            </div>
            <Badge
              variant="outline"
              className={cn(
                "cursor-pointer transition-all px-4 py-2 rounded-full text-sm font-medium",
                !selectedCategory 
                  ? "bg-orange-500 text-white hover:bg-orange-600 border-orange-500 shadow-lg" 
                  : "hover:bg-orange-500/10 hover:border-orange-500/30"
              )}
              onClick={() => setSelectedCategory(undefined)}
            >
              All Categories
            </Badge>
            {categories?.map((category) => (
              <Badge
                key={category.id}
                variant="outline"
                className={cn(
                  "cursor-pointer transition-all px-4 py-2 rounded-full text-sm font-medium",
                  selectedCategory === category.id 
                    ? "bg-orange-500 text-white hover:bg-orange-600 border-orange-500 shadow-lg" 
                    : "hover:bg-orange-500/10 hover:border-orange-500/30"
                )}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </Badge>
            ))}
          </div>

          {hasFilters && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleClearFilters} 
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4 mr-2" />
              Clear all filters
            </Button>
          )}
        </div>

        {/* Results */}
        {itemsLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
              <p className="text-muted-foreground">Loading items...</p>
            </div>
          </div>
        ) : items && items.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-8">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-medium text-foreground">{items.length}</span> item{items.length !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 0.03}s` }}
                >
                  <LostItemCard
                    id={item.id}
                    title={item.title}
                    description={item.description}
                    category={item.categories?.name}
                    categoryIcon={item.categories?.icon}
                    location={item.location_lost}
                    dateLost={item.date_lost}
                    imageUrl={item.image_url}
                    status={item.status}
                    reporterEmail={item.reporter_email}
                  />
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-24 bg-card/50 rounded-3xl border border-border/40">
            <div className="w-20 h-20 rounded-3xl bg-orange-500/10 flex items-center justify-center mx-auto mb-6">
              <Package className="h-10 w-10 text-orange-500/50" />
            </div>
            <h3 className="font-display text-2xl font-semibold mb-3">No Lost Items Found</h3>
            <p className="text-muted-foreground mb-6 text-lg">
              {hasFilters
                ? "Try adjusting your search or filters"
                : "No lost items have been reported yet"}
            </p>
            {hasFilters && (
              <Button variant="outline" onClick={handleClearFilters} className="px-6">
                Clear Filters
              </Button>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}