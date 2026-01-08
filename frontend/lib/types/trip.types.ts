export type TripType = {
  id: string;
  route: RouteType;
  departure_time: string;
  arrival_time: string | null;
  status: string;
  seats_available: number;
  base_price: string;
  bus: {
    id: string;
    plate_number: string;
    capacity: number;
    bus_type: string;
  };
};

export type RouteType = {
  id: string;
  source: string;
  destination: string;
  estimated_duration: string;
};

export type BusType = {
  id: string;
  plate_number: string;
  capacity: number;
  category: number; // e.g. 1 = Standard, 2 = Luxury (You can map this later)
};
