"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Wifi,
  Wind,
  ShieldCheck,
  Armchair,
  BusFront,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useGetTrip } from "@/lib/hooks/trip.hooks";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// --- Form Schema ---
const bookingSchema = z.object({
  seats: z.coerce.number().min(1, "Select at least 1 seat"),
  fullName: z.string().min(3, "Name must be at least 3 characters"),
  phone: z.string().min(10, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email address"),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

// --- Helper Functions ---
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const calculateArrivalTime = (departureTime: string, duration: string) => {
  const departure = new Date(departureTime);
  const [hours, minutes] = duration.split(":").map(Number);
  departure.setHours(departure.getHours() + hours);
  departure.setMinutes(departure.getMinutes() + minutes);
  return formatDate(departure.toISOString());
};

// --- Main Component ---
export default function TripDetailsPage({
  params,
}: {
  params: Promise<{ tripId: string }>;
}) {
  // 1. Unwrap Params (Next.js 15 Standard)
  const { tripId } = React.use(params);
  const router = useRouter();

  // 2. Data Fetching
  const { data: trip, isLoading } = useGetTrip(tripId);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  console.log("trip", trip);

  // 3. Form Hooks
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<BookingFormValues>({
    defaultValues: { seats: 1 },
  });

  // Watch seats to calculate price dynamically
  const selectedSeats = watch("seats");

  // Memoize price calculation
  const totalPrice = useMemo(() => {
    if (!trip) return 0;
    return parseFloat(trip.base_price) * (selectedSeats || 1);
  }, [trip, selectedSeats]);

  // 4. Handlers
  const onProceed = () => {
    setShowConfirmModal(true);
  };

  const onConfirmBooking = (data: BookingFormValues) => {
    // API Call logic here
    console.log("Booking Payload:", { ...data, tripId, totalPrice });

    toast.success("Booking Confirmed!", {
      description: `Your ticket for ${trip.route.source} to ${trip.route.destination} is ready.`,
    });

    setShowConfirmModal(false);
    setTimeout(() => router.push("/bookings/success"), 1000);
  };

  if (isLoading)
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  if (!trip) return <div className="p-8 text-center">Trip not found</div>;

  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* --- Card 1: Journey Details --- */}
        <div className="rounded-xl bg-card shadow-sm border border-border p-6 overflow-hidden relative">
          {/* Status Badge */}
          <div className="absolute top-4 right-4">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-blue-100 text-blue-700">
              {trip.status}
            </span>
          </div>

          <div className="flex flex-col gap-6 mt-2">
            {/* Source */}
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-blue-600 ring-4 ring-blue-50" />
                <div className="w-0.5 h-full bg-gray-200 my-1" />
              </div>
              <div>
                <p className="text-xs font-medium">Departure</p>
                <h3 className="text-lg font-bold primary">
                  {trip.route.source}
                </h3>
                <div className="flex items-center gap-2 text-sm text-secondary-foreground mt-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(trip.departure_time)}
                </div>
              </div>
            </div>

            {/* Destination */}
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-gray-900" />
              </div>
              <div>
                <p className="text-xs font-medium">Arrival (Est.)</p>
                <h3 className="text-lg font-bold primary">
                  {trip.route.destination}
                </h3>
                <div className="flex items-center gap-2 text-sm text-secondary-foreground mt-1">
                  <Clock className="w-3.5 h-3.5" />
                  {calculateArrivalTime(
                    trip.departure_time,
                    trip.route.estimated_duration
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-secondary-foreground">
              <BusFront className="w-4 h-4" />
              <span>
                Duration: <strong>{trip.route.estimated_duration}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2 text-secondary-foreground">
              <Armchair className="w-4 h-4" />
              <span>{trip.seats_available} seats left</span>
            </div>
          </div>
        </div>

        {/* --- Card 2: Amenities --- */}
        <div className="rounded-xl bg-card/10 shadow-sm border border-border p-5">
          <h3 className="text-sm font-semibold primary mb-3">
            Onboard Amenities
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Wind, label: "AC" },
              { icon: Wifi, label: "WiFi" },
              { icon: Armchair, label: "Leg Room" },
              { icon: ShieldCheck, label: "Insured" },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 text-sm text-secondary-foreground bg-card p-2 rounded-md"
              >
                <item.icon className="w-4 h-4 text-blue-600" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* --- Card 3: Passenger Details Form --- */}
        <form
          onSubmit={handleSubmit(onProceed)}
          className="rounded-xl bg-card/40 shadow-sm border border-border p-5 space-y-4"
        >
          <h3 className="text-sm font-semibold primary mb-2">
            Passenger Details
          </h3>

          {/* Seats Select */}
          <div>
            <label className="text-xs font-medium text-primary block mb-1.5">
              No. of Seats
            </label>
            <select
              {...register("seats")}
              className="w-full p-2.5 rounded-lg border border-gray-200 bg-card focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            >
              {[...Array(Math.min(10, trip.seats_available))].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} Passenger{i > 0 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Inputs */}
          <div className="space-y-3">
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                {...register("fullName")}
                placeholder="Full Name"
                className="w-full pl-9 p-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              {errors.fullName && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                {...register("phone")}
                placeholder="Phone Number"
                type="tel"
                className="w-full pl-9 p-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              {errors.phone && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                {...register("email")}
                placeholder="Email Address"
                type="email"
                className="w-full pl-9 p-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-secondary-foreground">Total Price</p>
              <p className="text-2xl font-bold primary">
                ₦{totalPrice.toLocaleString()}
              </p>
            </div>
            <Button
              onClick={handleSubmit(onProceed)}
              disabled={!isValid}
              className="h-12 px-8 bg-blue-600 hover:bg-blue-700 text-base rounded-xl font-semibold w-1/2"
            >
              Continue
            </Button>
          </div>
        </form>
      </div>

      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Booking</DialogTitle>
            <DialogDescription>
              Please review your ticket details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 bg-card p-4 rounded-xl border border-border text-sm">
            <div className="flex justify-between">
              <span className="text-secondary-foreground">Passenger</span>
              <span className="font-semibold primary">{watch("fullName")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-foreground">Route</span>
              <span className="font-semibold primary">
                {trip.route.source} → {trip.route.destination}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-foreground">Date</span>
              <span className="font-semibold primary">{trip.route.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-foreground">Seats</span>
              <span className="font-semibold primary">{watch("seats")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary-foreground">Total Price</span>
              <span className="font-semibold primary">
                ₦{totalPrice.toLocaleString()}
              </span>
            </div>
          </div>
          <Button
            onClick={handleSubmit(onConfirmBooking)}
            className="rounded-xl text-primary bg-blue-600 hover:bg-blue-700"
          >
            Pay Now
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowConfirmModal(false)}
            className="rounded-xl"
          >
            Cancel
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
