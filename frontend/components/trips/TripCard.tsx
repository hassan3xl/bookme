import Link from "next/link";
import React from "react";
import {
  MapPin,
  Calendar,
  Clock,
  Armchair,
  BusFront,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button"; // Assuming you have shadcn Button
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "../ui/badge";
import { formatDate, formatTime } from "@/lib/utils";
import { TripType } from "@/lib/types/trip.types";

const TripCard = ({ trip }: { trip: TripType }) => {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "SCHEDULED":
        return "default"; // blue/black usually
      case "ONGOING":
        return "secondary";
      case "COMPLETED":
        return "outline";
      case "CANCELLED":
        return "destructive";
      default:
        return "secondary";
    }
  };

  // Safe formatting for currency
  const price = parseFloat(trip.base_price).toLocaleString("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  });

  return (
    <Link href={`/trips/${trip.id}`} className="block group">
      <Card className="hover:shadow-lg transition-shadow duration-200 border-border/60">
        {/* --- Header: Route & Status --- */}
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-lg font-bold text-foreground">
                <span>{trip.route.source}</span>
                <ArrowRight className="w-5 h-5 text-muted-foreground" />
                <span>{trip.route.destination}</span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground gap-2">
                <BusFront className="w-3.5 h-3.5" />
                <span>Bus: {trip.bus.plate_number}</span>
              </div>
            </div>
            <Badge variant={getStatusVariant(trip.status)}>{trip.status}</Badge>
          </div>
        </CardHeader>

        {/* --- Content: Time & Duration --- */}
        <CardContent className="p-4 py-2">
          <div className="grid grid-cols-2 gap-4 bg-muted/30 p-3 rounded-lg border border-border/50">
            {/* Departure */}
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                Departure
              </span>
              <div className="flex items-center gap-2 mt-1">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold">
                  {formatDate(trip.departure_time)}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Clock className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold">
                  {formatTime(trip.departure_time)}
                </span>
              </div>
            </div>

            {/* Duration */}
            <div className="flex flex-col pl-4 border-l border-border/50">
              <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                Est. Duration
              </span>
              <div className="flex items-center gap-2 mt-2 h-full">
                <span className="text-sm font-medium">
                  {trip.route.estimated_duration}
                </span>
              </div>
            </div>
          </div>
        </CardContent>

        {/* --- Footer: Seats & Price --- */}
        <CardFooter className="p-4 pt-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Armchair
              className={`w-5 h-5 ${
                trip.seats_available < 5 ? "text-orange-500" : "text-green-600"
              }`}
            />
            <span className="text-sm font-medium">
              <span
                className={
                  trip.seats_available < 5
                    ? "text-orange-600 font-bold"
                    : "text-foreground"
                }
              >
                {trip.seats_available}
              </span>
              <span className="text-muted-foreground ml-1">seats left</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-xl font-bold text-primary">{price}</div>
            {/* <Button size="sm" className="transition-all">
              Book Now
            </Button> */}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
};

export default TripCard;
