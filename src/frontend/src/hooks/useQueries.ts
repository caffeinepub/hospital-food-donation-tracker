import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Donation, Hospital, Recipient } from "../backend.d";
import { useActor } from "./useActor";

// ── Query hooks ──────────────────────────────────────────────────────────────

export function useHospitals() {
  const { actor, isFetching } = useActor();
  return useQuery<Hospital[]>({
    queryKey: ["hospitals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listHospitals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecipients() {
  const { actor, isFetching } = useActor();
  return useQuery<Recipient[]>({
    queryKey: ["recipients"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listRecipients();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecipientsByHospital(hospitalId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Recipient[]>({
    queryKey: ["recipients", "hospital", hospitalId?.toString()],
    queryFn: async () => {
      if (!actor || hospitalId === null) return [];
      return actor.listRecipientsByHospital(hospitalId);
    },
    enabled: !!actor && !isFetching && hospitalId !== null,
  });
}

export function useDonations() {
  const { actor, isFetching } = useActor();
  return useQuery<Donation[]>({
    queryKey: ["donations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listDonations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDonationsByDate(date: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Donation[]>({
    queryKey: ["donations", "date", date],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listDonationsByDate(date);
    },
    enabled: !!actor && !isFetching && !!date,
  });
}

export function useDonationsByDateHospital(
  date: string,
  hospitalId: bigint | null,
) {
  const { actor, isFetching } = useActor();
  return useQuery<Donation[]>({
    queryKey: ["donations", "date-hospital", date, hospitalId?.toString()],
    queryFn: async () => {
      if (!actor) return [];
      if (hospitalId !== null) {
        return actor.listDonationsByDateHospital(date, hospitalId);
      }
      return actor.listDonationsByDate(date);
    },
    enabled: !!actor && !isFetching && !!date,
  });
}

export function useTotals() {
  const { actor, isFetching } = useActor();
  return useQuery<{
    donations: number;
    hospitals: number;
    recipients: number;
  }>({
    queryKey: ["totals"],
    queryFn: async () => {
      if (!actor) return { donations: 0, hospitals: 0, recipients: 0 };
      const [donations, hospitals, recipients] = await Promise.all([
        actor.getTotalDonations(),
        actor.getTotalHospitals(),
        actor.getTotalRecipients(),
      ]);
      return {
        donations: Number(donations),
        hospitals: Number(hospitals),
        recipients: Number(recipients),
      };
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Mutation hooks ────────────────────────────────────────────────────────────

export function useCreateHospital() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      location,
    }: {
      name: string;
      location: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createHospital(name, location);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hospitals"] });
      queryClient.invalidateQueries({ queryKey: ["totals"] });
    },
  });
}

export function useCreateRecipient() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      phoneNumber,
      hospitalId,
    }: {
      phoneNumber: string;
      hospitalId: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createRecipient(phoneNumber, hospitalId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recipients"] });
      queryClient.invalidateQueries({ queryKey: ["totals"] });
    },
  });
}

export function useLogDonation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      foodItem,
      quantity,
      donorName,
      hospitalId,
      recipientId,
      date,
    }: {
      foodItem: string;
      quantity: string;
      donorName: string;
      hospitalId: bigint;
      recipientId: bigint;
      date: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.logDonation(
        foodItem,
        quantity,
        donorName,
        hospitalId,
        recipientId,
        date,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["donations"] });
      queryClient.invalidateQueries({ queryKey: ["totals"] });
    },
  });
}
