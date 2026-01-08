import { apiService } from "../services/apiService";

export const tripsApi = {
  getTrips: async () => {
    const res = await apiService.get("/trips/");
    return res;
  },

  getTrip: async (tripId: string) => {
    const res = await apiService.get(`/trips/${tripId}/`);
    return res;
  },
};
