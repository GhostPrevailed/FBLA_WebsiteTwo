import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { ItemCard } from "@/components/items/ItemCard";
import { ClaimModal } from "@/components/items/ClaimModal";
import { useRecentItems, useItemStats, FoundItem } from "@/hooks/useItems";
import { Search, PlusCircle, Package, CheckCircle, TrendingUp, ArrowRight, Loader2, Backpack, MapPin, Clock, Users, Heart, BookOpen } from "lucide-react";
import { useState } from "react";

export default function Index() {
  const { data: recentItems, isLoading: itemsLoading } = useRecentItems(6);
  const { data: statsData } = useItemStats();
  const [claimItem, setClaimItem] = useState<FoundItem | null>(null);

  const stats = [
    { icon: Package, label: "Items Reported", value: statsData?.totalItems || 0, color: "bg-primary" },
    { icon: CheckCircle, label: "Reunited!", value: statsData?.claimedItems || 0, color: "bg-success" },
    { icon: Heart, label: "Success Rate", value: `${statsData?.successRate || 0}%`, color: "bg-accent" },
  ];

  const features = [
    {
      icon: Search,
      title: "Easy to Search",
      description: "Find your lost items quickly with simple search and category filters.",
    },
    {
      icon: Users,
      title: "Community Powered",
      description: "Students and staff help each other find lost belongings every day.",
    },
    {
      icon: Clock,
      title: "Quick Updates",
      description: "Get notified when your item is found so you can pick it up fast!",
    },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-accent/5 to-background">
        {/* Background Pattern */}
        <div className="absolute inset-0 pattern-dots opacity-40" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/15 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />
        
        <div className="container relative py-16 md:py-24 lg:py-32">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 border-2 border-primary/20 text-primary text-sm font-bold animate-fade-in">
              <Backpack className="h-5 w-5" />
              Your School's Lost & Found Hub
            </div>

            {/* Heading */}
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight animate-slide-up text-foreground">
              Lost Something at School?
              <span className="block text-primary mt-2">We're Here to Help! 🎒</span>
            </h1>

            {/* Description */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-in leading-relaxed font-medium" style={{ animationDelay: "0.1s" }}>
              Report found items, search for your lost stuff, and help your classmates find their belongings. It's easy!
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 w-full sm:w-auto h-14 text-base px-8 rounded-2xl font-bold">
                <Link to="/browse">
                  <Search className="mr-2 h-5 w-5" />
                  Find My Stuff
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto h-14 text-base px-8 rounded-2xl font-bold border-2 hover:bg-accent/10 hover:border-accent transition-all duration-300">
                <Link to="/report">
                  <PlusCircle className="mr-2 h-5 w-5" />
                  I Found Something
                </Link>
              </Button>
            </div>

            {/* Floating Elements */}
            <div className="absolute top-24 left-8 hidden lg:block animate-float">
              <div className="w-16 h-16 rounded-2xl bg-primary shadow-lg flex items-center justify-center rotate-12">
                <Backpack className="h-8 w-8 text-white" />
              </div>
            </div>
            <div className="absolute top-40 right-12 hidden lg:block animate-float-delayed">
              <div className="w-14 h-14 rounded-2xl bg-accent shadow-lg flex items-center justify-center -rotate-6">
                <BookOpen className="h-7 w-7 text-foreground" />
              </div>
            </div>
            <div className="absolute bottom-24 left-20 hidden lg:block animate-float-delayed">
              <div className="w-12 h-12 rounded-xl bg-success shadow-lg flex items-center justify-center rotate-6">
                <Heart className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative -mt-6 z-10">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="bg-card rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-fade-in border-2 border-border/50"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-center gap-4">
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${stat.color} shadow-md`}>
                    <stat.icon className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <div className="font-display text-3xl font-bold text-foreground">
                      {stat.value}
                    </div>
                    <div className="text-sm font-semibold text-muted-foreground">{stat.label}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">Why Use Our Lost & Found?</h2>
            <p className="text-muted-foreground mt-3 text-lg font-medium">Made by students, for students! 📚</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group p-7 rounded-2xl bg-card border-2 border-border/50 hover:border-primary/40 hover:shadow-lg transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-5 group-hover:bg-primary/20 transition-colors duration-300">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-bold mb-2 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed font-medium">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Items Section */}
      <section className="py-16 md:py-24 bg-secondary/50 border-y-2 border-border/30">
        <div className="container">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">Recently Found Items 🔍</h2>
              <p className="text-muted-foreground mt-2 text-lg font-medium">Is one of these yours?</p>
            </div>
            <Button asChild variant="outline" className="group rounded-xl border-2 font-bold hover:bg-primary/5 hover:border-primary/40">
              <Link to="/browse">
                See All Items
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          {itemsLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-muted-foreground font-medium">Loading items...</p>
              </div>
            </div>
          ) : recentItems && recentItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentItems.map((item, index) => (
                <div
                  key={item.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <ItemCard
                    id={item.id}
                    title={item.title}
                    description={item.description}
                    category={item.categories?.name}
                    categoryIcon={item.categories?.icon}
                    location={item.location_found}
                    dateFound={item.date_found}
                    imageUrl={item.image_url}
                    status={item.status}
                    onClaim={() => setClaimItem(item)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-card rounded-2xl border-2 border-border/40">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 mx-auto mb-6 flex items-center justify-center">
                <Package className="h-10 w-10 text-primary" />
              </div>
              <h3 className="font-display text-2xl font-bold mb-3 text-foreground">No Items Yet!</h3>
              <p className="text-muted-foreground mb-6 text-lg font-medium">Be the first to report a found item 🎉</p>
              <Button asChild className="bg-primary hover:bg-primary/90 rounded-xl font-bold shadow-lg">
                <Link to="/report">
                  <PlusCircle className="mr-2 h-5 w-5" />
                  Report Found Item
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 pattern-dots opacity-30" />
        
        <div className="container relative">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">How Does It Work? 🤔</h2>
            <p className="text-muted-foreground mt-3 text-lg font-medium">Three easy steps to get your stuff back!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "1",
                title: "Search or Report",
                description: "Lost something? Search our listings. Found something? Report it!",
                color: "bg-primary",
                emoji: "🔍"
              },
              {
                step: "2",
                title: "Claim Your Item",
                description: "See your stuff? Tell us a detail only you would know to prove it's yours.",
                color: "bg-accent",
                emoji: "✋"
              },
              {
                step: "3",
                title: "Pick It Up!",
                description: "Come to the school office and get reunited with your belongings.",
                color: "bg-success",
                emoji: "🎉"
              },
            ].map((item, index) => (
              <div
                key={item.step}
                className="text-center space-y-4 animate-fade-in p-6 rounded-2xl bg-card border-2 border-border/40 hover:border-primary/30 transition-all"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${item.color} shadow-lg mx-auto`}>
                  <span className="font-display text-2xl font-bold text-white">
                    {item.step}
                  </span>
                </div>
                <div className="text-3xl">{item.emoji}</div>
                <h3 className="font-display text-xl font-bold text-foreground">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed font-medium">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="relative overflow-hidden rounded-3xl bg-primary p-10 md:p-14 text-center">
            <div className="absolute inset-0 pattern-dots opacity-10" />
            
            <div className="relative z-10 max-w-2xl mx-auto">
              <div className="text-5xl mb-4">📦</div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Find Your Stuff?
              </h2>
              <p className="text-white/90 text-lg mb-8 font-medium">
                Search for your lost items or help a classmate find theirs!
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button asChild size="lg" className="w-full sm:w-auto h-14 text-base px-8 bg-white text-primary hover:bg-white/90 rounded-xl font-bold shadow-lg hover:scale-105 transition-all">
                  <Link to="/browse">
                    <Search className="mr-2 h-5 w-5" />
                    Search Items
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full sm:w-auto h-14 text-base px-8 bg-transparent border-2 border-white/40 text-white hover:bg-white/10 rounded-xl font-bold hover:scale-105 transition-all">
                  <Link to="/report">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Report a Find
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Claim Modal */}
      {claimItem && (
        <ClaimModal
          open={!!claimItem}
          onOpenChange={(open) => !open && setClaimItem(null)}
          itemId={claimItem.id}
          itemTitle={claimItem.title}
        />
      )}
    </Layout>
  );
}