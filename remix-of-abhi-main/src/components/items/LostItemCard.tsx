import { useState } from "react";
import { MapPin, Calendar, Tag, Mail, Clock, Search as SearchIcon, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format, formatDistanceToNow } from "date-fns";
import { FoundItModal } from "./FoundItModal";

interface LostItemCardProps {
  id: string;
  title: string;
  description?: string | null;
  category?: string | null;
  categoryIcon?: string | null;
  location: string;
  dateLost: string;
  imageUrl?: string | null;
  status: "pending" | "approved" | "claimed" | "expired";
  reporterEmail: string;
}

const statusConfig = {
  pending: { 
    label: "Pending Review", 
    className: "bg-warning/15 text-warning border-warning/30",
    icon: Clock
  },
  approved: { 
    label: "Looking", 
    className: "bg-orange-500/15 text-orange-600 border-orange-500/30",
    icon: SearchIcon
  },
  claimed: { 
    label: "Found", 
    className: "bg-success/15 text-success border-success/30",
    icon: Sparkles
  },
  expired: { 
    label: "Expired", 
    className: "bg-destructive/15 text-destructive border-destructive/30",
    icon: null
  },
};

export function LostItemCard({
  id,
  title,
  description,
  category,
  location,
  dateLost,
  imageUrl,
  status,
  reporterEmail,
}: LostItemCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const statusInfo = statusConfig[status];
  const StatusIcon = statusInfo.icon;

  return (
    <>
      <Card className="group overflow-hidden border-border/40 bg-card hover:shadow-xl hover:border-primary/30 transition-all duration-500 hover-lift">
        <div className="aspect-[4/3] overflow-hidden bg-muted relative">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="h-full w-full object-cover transition-all duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-orange-500/5 via-primary/5 to-secondary">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500/20 to-primary/20 flex items-center justify-center">
                <Tag className="h-10 w-10 text-orange-500/50" />
              </div>
            </div>
          )}
          
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <Badge
            variant="outline"
            className={cn(
              "absolute top-3 right-3 border backdrop-blur-md font-medium flex items-center gap-1.5",
              statusInfo.className
            )}
          >
            {StatusIcon && <StatusIcon className="h-3 w-3" />}
            {statusInfo.label}
          </Badge>

          {/* Date badge */}
          <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Badge variant="secondary" className="backdrop-blur-md bg-black/50 text-white border-0">
              Lost {formatDistanceToNow(new Date(dateLost), { addSuffix: true })}
            </Badge>
          </div>
        </div>

        <CardContent className="p-5 space-y-4">
          <div>
            <h3 className="font-display font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors duration-300">
              {title}
            </h3>
            {description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1.5 leading-relaxed">
                {description}
              </p>
            )}
          </div>

          <div className="space-y-2">
            {category && (
              <div className="flex items-center gap-2.5 text-sm">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                  <Tag className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="text-muted-foreground">{category}</span>
              </div>
            )}
            <div className="flex items-center gap-2.5 text-sm">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/10">
                <MapPin className="h-3.5 w-3.5 text-orange-500" />
              </div>
              <span className="text-muted-foreground line-clamp-1">{location}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary">
                <Calendar className="h-3.5 w-3.5 text-secondary-foreground" />
              </div>
              <span className="text-muted-foreground">{format(new Date(dateLost), "MMM d, yyyy")}</span>
            </div>
          </div>

          {status === "approved" && (
            <Button
              onClick={() => setIsModalOpen(true)}
              className="w-full mt-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl font-medium"
            >
              <Mail className="h-4 w-4 mr-2" />
              I Found This!
            </Button>
          )}
        </CardContent>
      </Card>

      <FoundItModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        itemId={id}
        itemTitle={title}
        reporterEmail={reporterEmail}
      />
    </>
  );
}