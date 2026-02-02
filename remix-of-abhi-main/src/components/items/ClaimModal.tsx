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

const claimSchema = z.object({
  claimant_name: z.string().min(2, "Name must be at least 2 characters").max(100),
  claimant_email: z.string().email("Please enter a valid email").max(255),
  claimant_phone: z.string().optional(),
  description: z.string().min(20, "Please provide at least 20 characters describing your item").max(1000),
  proof_of_ownership: z.string().optional(),
});

type ClaimFormData = z.infer<typeof claimSchema>;

interface ClaimModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemId: string;
  itemTitle: string;
}

export function ClaimModal({ open, onOpenChange, itemId, itemTitle }: ClaimModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ClaimFormData>({
    resolver: zodResolver(claimSchema),
    defaultValues: {
      claimant_name: "",
      claimant_email: "",
      claimant_phone: "",
      description: "",
      proof_of_ownership: "",
    },
  });

  async function onSubmit(data: ClaimFormData) {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("claims").insert([{
        item_id: itemId,
        claimant_name: data.claimant_name,
        claimant_email: data.claimant_email,
        claimant_phone: data.claimant_phone || null,
        description: data.description,
        proof_of_ownership: data.proof_of_ownership || null,
      }]);

      if (error) throw error;

      toast({
        title: "Claim Submitted!",
        description: "We'll review your claim and get back to you soon.",
      });

      form.reset();
      onOpenChange(false);
    } catch (error) {
      console.error("Error submitting claim:", error);
      toast({
        title: "Error",
        description: "Failed to submit claim. Please try again.",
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
          <DialogTitle className="font-display text-xl">Claim Item</DialogTitle>
          <DialogDescription>
            Submit a claim for <span className="font-medium text-foreground">{itemTitle}</span>. 
            Please describe the item to help us verify ownership.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="claimant_name"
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
                name="claimant_email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email *</FormLabel>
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
              name="claimant_phone"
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Describe Your Item *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Please describe any unique features, colors, or markings that can help identify this as your item..."
                      className="min-h-[100px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Include specific details that only the owner would know
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="proof_of_ownership"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Proof of Ownership (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Receipt, photo on your phone, engraving details..."
                      className="min-h-[60px] resize-none"
                      {...field}
                    />
                  </FormControl>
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
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Submit Claim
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
