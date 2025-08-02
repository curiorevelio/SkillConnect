import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { ExpertProfile, Service, User } from "@shared/schema";

interface BookingModalProps {
  expert: ExpertProfile & { user: User };
  services: Service[];
  open: boolean;
  onClose: () => void;
}

const bookingSchema = z.object({
  serviceId: z.string().min(1, "Please select a service"),
  scheduledAt: z.string().min(1, "Please select date and time"),
  topic: z.string().min(1, "Please enter a session topic"),
  notes: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

export function BookingModal({ expert, services, open, onClose }: BookingModalProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      serviceId: "",
      scheduledAt: "",
      topic: "",
      notes: "",
    },
  });

  const bookingMutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      if (!isAuthenticated) {
        throw new Error("You must be logged in to book a session");
      }

      const service = services.find(s => s.id === data.serviceId);
      if (!service) {
        throw new Error("Selected service not found");
      }

      const bookingData = {
        expertId: expert.id,
        serviceId: data.serviceId,
        scheduledAt: new Date(data.scheduledAt).toISOString(),
        duration: service.duration,
        topic: data.topic,
        notes: data.notes || "",
        totalAmount: service.price,
      };

      await apiRequest("POST", "/api/bookings", bookingData);
    },
    onSuccess: () => {
      toast({
        title: "Booking Confirmed!",
        description: "Your session has been booked successfully. You will receive a confirmation email shortly.",
      });
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["/api/seeker/bookings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/expert/bookings"] });
      
      form.reset();
      setSelectedService(null);
      onClose();
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      toast({
        title: "Booking Failed",
        description: (error as Error).message || "Failed to book session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const onSubmit = (data: BookingFormData) => {
    bookingMutation.mutate(data);
  };

  const handleServiceChange = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    setSelectedService(service || null);
    form.setValue("serviceId", serviceId);
  };

  // Generate time slots for the next 30 days
  const generateTimeSlots = () => {
    const slots = [];
    const now = new Date();
    
    for (let day = 1; day <= 30; day++) {
      const date = new Date(now);
      date.setDate(date.getDate() + day);
      
      // Skip weekends for this example
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      const timeSlots = [
        "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"
      ];
      
      timeSlots.forEach(time => {
        const [hours, minutes] = time.split(':');
        const slotDate = new Date(date);
        slotDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        
        // Only show future slots
        if (slotDate > now) {
          slots.push({
            value: slotDate.toISOString(),
            label: `${date.toLocaleDateString()} at ${time}`,
          });
        }
      });
    }
    
    return slots.slice(0, 20); // Limit to 20 slots for better UX
  };

  const timeSlots = generateTimeSlots();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg bg-slate-800 border-slate-700 text-slate-50">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Book a Session</DialogTitle>
        </DialogHeader>

        {/* Expert Info */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <img
              src={expert.user?.profileImageUrl || `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=face&auto=format`}
              alt={`${expert.user?.firstName} ${expert.user?.lastName}`}
              className="w-16 h-16 rounded-full object-cover"
            />
            <div>
              <h3 className="text-xl font-semibold">
                {expert.user?.firstName} {expert.user?.lastName}
              </h3>
              <p className="text-slate-400">{expert.title}</p>
              <p className="text-primary font-semibold">
                ${Number(expert.hourlyRate).toFixed(0)}/hour
              </p>
            </div>
          </div>
        </div>

        {!isAuthenticated ? (
          <div className="text-center py-8">
            <p className="text-slate-300 mb-4">You need to sign in to book a session.</p>
            <Button onClick={handleLogin} className="w-full">
              Sign In to Book
            </Button>
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-400">This expert hasn't set up services yet.</p>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Session Topic</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g., System Design Review"
                        className="bg-slate-900 border-slate-600 text-slate-50"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="serviceId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Service Type</FormLabel>
                    <Select onValueChange={handleServiceChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-slate-900 border-slate-600 text-slate-50">
                          <SelectValue placeholder="Select a service" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-slate-900 border-slate-600">
                        {services.map((service) => (
                          <SelectItem key={service.id} value={service.id}>
                            {service.name} ({service.duration} min) - ${Number(service.price).toFixed(0)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="scheduledAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date & Time</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-slate-900 border-slate-600 text-slate-50">
                          <SelectValue placeholder="Select date and time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-slate-900 border-slate-600">
                        {timeSlots.map((slot) => (
                          <SelectItem key={slot.value} value={slot.value}>
                            {slot.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Describe what you'd like to cover in this session..."
                        className="bg-slate-900 border-slate-600 text-slate-50 h-20"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {selectedService && (
                <div className="border-t border-slate-700 pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg">Total:</span>
                    <span className="text-2xl font-bold text-primary">
                      ${Number(selectedService.price).toFixed(0)}
                    </span>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={bookingMutation.isPending}
              >
                {bookingMutation.isPending ? "Booking..." : "Confirm Booking & Pay"}
              </Button>

              <p className="text-xs text-slate-400 text-center">
                You'll receive a confirmation email with meeting details after booking.
              </p>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
