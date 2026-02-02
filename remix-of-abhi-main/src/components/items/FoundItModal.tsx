import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const foundItSchema = z.object({
  finder_name: z.string().min(2, "Name must be at least 2 characters").max(100),
  finder_email: z.string().email("Please enter a valid email").max(255),
  finder_phone: z.string().optional(),
  message: z.string().min(10, "Please provide at least 10 characters").max(1000),
  location_found: z.string().min(2, "Please specify where you found the item").max(255),
});

type FoundItFormData = z.infer<typeof foundItSchema>;

interface FoundItModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemId: string;
  itemTitle: string;
  reporterEmail: string;
}

export function FoundItModal({ open, onOpenChange, itemId, itemTitle, reporterEmail }: FoundItModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<FoundItFormData>({
    resolver: zodResolver(foundItSchema),
    defaultValues: {
      finder_name: "",
      finder_email: "",
      finder_phone: "",
      message: "",
      location_found: "",
    },
  });

  async function onSubmit(data: FoundItFormData) {
    setIsSubmitting(true);
    try {
      // Insert a claim record for tracking (reusing claims table)
      const { error } = await supabase.from("claims").insert([{
        item_id: itemId,
        claimant_name: data.finder_name,
        claimant_email: data.finder_email,
        claimant_phone: data.finder_phone || null,
        description: `FOUND ITEM REPORT:\nLocation: ${data.location_found}\n\nMessage: ${data.message}`,
        proof_of_ownership: `Finder contact - Reporter email: ${reporterEmail}`,
      }]);

      if (error) throw error;

      toast({
        title: "Message Sent!",
        description: "The owner has been notified. They will contact you soon.",
      });

      form.reset();
      onOpenChange(false);
    } catch (error) {
      console.error("Error submitting found report:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">I Found This Item!</DialogTitle>
          <DialogDescription>
            Let the owner of <span className="font-medium text-foreground">{itemTitle}</span> know you found their item.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="finder_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="finder_email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Email *</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="john@school.edu" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="finder_phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="(555) 123-4567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location_found"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Where Did You Find It? *</FormLabel>
                  <FormControl>
                    <Input placeholder="Library, Room 201, etc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message to Owner *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe where/when you found the item and how the owner can contact you to retrieve it..."
                      className="min-h-[100px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Include details about how to arrange pickup
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="gradient-hero">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Send Message
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
