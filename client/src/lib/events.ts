import { queryOptions } from "@tanstack/react-query";

import { client } from "./client";

const eventsKeyRoot = ["events"] as const;

const parseEdenError = (error: unknown) => {
    if (error && typeof error === "object") {
        const err = error as {
            status?: number;
            value?: { message?: string };
        };

        if (err.value?.message) {
            return err.value.message;
        }

        if (typeof err.status !== "undefined") {
            return `Request failed (${String(err.status)})`;
        }
    }

    return "Request failed";
};

const removeUndefined = <T extends Record<string, unknown>>(payload: T): T =>
    Object.fromEntries(
        Object.entries(payload).filter(([, value]) => value !== undefined)
    ) as T;

export type EventStatus = "draft" | "live" | "finished" | "archived";
export type StationType = "boulder" | "lead" | "speed";

export type EventRecord = {
    id: string;
    name: string;
    slug: string;
    location: string;
    startDate: string;
    endDate: string;
    status: EventStatus;
    createdBy: string | null;
    createdAt: string;
    updatedAt: string;
};

export type EventFilters = {
    status?: EventStatus;
};

type EventEditableFields = Pick<
    EventRecord,
    "name" | "slug" | "location" | "startDate" | "endDate" | "status"
>;

export type CreateEventInput = EventEditableFields & {
    createdBy?: string;
};

export type UpdateEventInput = {
    eventId: string;
    data: Partial<EventEditableFields>;
};

type DeleteResult = { deleted: number };

export type EventRoleRecord = {
    id: string;
    eventId: string;
    userId: string;
    role: string;
};

export type CreateEventRoleInput = {
    eventId: string;
    userId: string;
    role: string;
};

export type DeleteEventRoleInput = {
    eventId: string;
    roleId: string;
};

export type EventCategoryRecord = {
    id: string;
    eventId: string;
    name: string;
    shortCode: string;
    order: number;
};

type EventCategoryEditableFields = Omit<EventCategoryRecord, "id" | "eventId">;

export type CreateEventCategoryInput = {
    eventId: string;
} & EventCategoryEditableFields;

export type UpdateEventCategoryInput = {
    eventId: string;
    categoryId: string;
    data: Partial<EventCategoryEditableFields>;
};

export type DeleteEventCategoryInput = {
    eventId: string;
    categoryId: string;
};

export type EventRoundRecord = {
    id: string;
    eventId: string;
    name: string;
    order: number;
    startTime: string | null;
    endTime: string | null;
};

type EventRoundEditableFields = Omit<EventRoundRecord, "id" | "eventId">;

export type CreateEventRoundInput = {
    eventId: string;
    name: string;
    order: number;
    startTime?: string | null;
    endTime?: string | null;
};

export type UpdateEventRoundInput = {
    eventId: string;
    roundId: string;
    data: Partial<EventRoundEditableFields>;
};

export type DeleteEventRoundInput = {
    eventId: string;
    roundId: string;
};

export type StationRecord = {
    id: string;
    eventId: string;
    roundId: string | null;
    name: string;
    type: StationType;
    order: number;
};

type StationWritableFields = {
    roundId?: string | null;
    name: string;
    type: StationType;
    order: number;
};

export type CreateStationInput = {
    eventId: string;
} & StationWritableFields;

export type UpdateStationInput = {
    eventId: string;
    stationId: string;
    data: Partial<StationWritableFields>;
};

export type DeleteStationInput = {
    eventId: string;
    stationId: string;
};

export type StationFilters = {
    roundId?: string;
};

const detailKey = (eventId: string) =>
    [...eventsKeyRoot, "detail", eventId] as const;

export const eventsKeys = {
    root: eventsKeyRoot,
    list: (status: EventStatus | "all" = "all") =>
        [...eventsKeyRoot, "list", status] as const,
    detail: (eventId: string) => detailKey(eventId),
    roles: (eventId: string) =>
        [...detailKey(eventId), "roles"] as const,
    categories: (eventId: string) =>
        [...detailKey(eventId), "categories"] as const,
    rounds: (eventId: string) =>
        [...detailKey(eventId), "rounds"] as const,
    stationsIndex: (eventId: string) =>
        [...detailKey(eventId), "stations"] as const,
    stations: (eventId: string, roundId?: string | null) =>
        [...detailKey(eventId), "stations", roundId ?? "all"] as const,
};

export const fetchEvents = async (
    filters?: EventFilters
): Promise<EventRecord[]> => {
    const query = filters ? removeUndefined(filters) : undefined;
    const args = query && Object.keys(query).length > 0 ? { query } : undefined;
    const { data, error } = await client.api.events.get(args);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data ?? [];
};

export const fetchEvent = async (eventId: string): Promise<EventRecord | null> => {
    const { data, error } = await client.api.events({ eventId }).get();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data ?? null;
};

export const createEvent = async (
    input: CreateEventInput
): Promise<EventRecord> => {
    const payload = removeUndefined(input);
    const { data, error } = await client.api.events.post(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const updateEvent = async ({
    eventId,
    data,
}: UpdateEventInput): Promise<EventRecord> => {
    const payload = removeUndefined(data);
    const { data: updated, error } = await client.api.events({ eventId }).patch(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    if (!updated) {
        throw new Error("Event not found");
    }

    return updated;
};

export const deleteEvent = async (eventId: string): Promise<DeleteResult> => {
    const { data, error } = await client.api.events({ eventId }).delete();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const eventsQueryOptions = (filters?: EventFilters) =>
    queryOptions({
        queryKey: eventsKeys.list(filters?.status ?? "all"),
        queryFn: () => fetchEvents(filters),
        staleTime: 1000 * 30,
    });

export const eventDetailQueryOptions = (eventId: string) =>
    queryOptions({
        queryKey: eventsKeys.detail(eventId),
        queryFn: () => fetchEvent(eventId),
        enabled: eventId.length > 0,
        staleTime: 1000 * 10,
    });

export const fetchEventRoles = async (
    eventId: string
): Promise<EventRoleRecord[]> => {
    const { data, error } = await client.api.events({ eventId }).roles.get();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data ?? [];
};

export const createEventRole = async ({
    eventId,
    ...input
}: CreateEventRoleInput): Promise<EventRoleRecord> => {
    const { data, error } = await client
        .api.events({ eventId })
        .roles.post(input);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const deleteEventRole = async ({
    eventId,
    roleId,
}: DeleteEventRoleInput): Promise<DeleteResult> => {
    const { data, error } = await client
        .api.events({ eventId })
        .roles({ roleId })
        .delete();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const eventRolesQueryOptions = (eventId: string) =>
    queryOptions({
        queryKey: eventsKeys.roles(eventId),
        queryFn: () => fetchEventRoles(eventId),
        enabled: eventId.length > 0,
        staleTime: 1000 * 10,
    });

export const fetchEventCategories = async (
    eventId: string
): Promise<EventCategoryRecord[]> => {
    const { data, error } = await client
        .api.events({ eventId })
        .categories.get();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data ?? [];
};

export const createEventCategory = async ({
    eventId,
    ...input
}: CreateEventCategoryInput): Promise<EventCategoryRecord> => {
    const { data, error } = await client
        .api.events({ eventId })
        .categories.post(input);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const updateEventCategory = async ({
    eventId,
    categoryId,
    data,
}: UpdateEventCategoryInput): Promise<EventCategoryRecord> => {
    const payload = removeUndefined(data);
    const { data: updated, error } = await client
        .api.events({ eventId })
        .categories({ categoryId })
        .patch(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    if (!updated) {
        throw new Error("Category not found");
    }

    return updated;
};

export const deleteEventCategory = async ({
    eventId,
    categoryId,
}: DeleteEventCategoryInput): Promise<DeleteResult> => {
    const { data, error } = await client
        .api.events({ eventId })
        .categories({ categoryId })
        .delete();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const eventCategoriesQueryOptions = (eventId: string) =>
    queryOptions({
        queryKey: eventsKeys.categories(eventId),
        queryFn: () => fetchEventCategories(eventId),
        enabled: eventId.length > 0,
        staleTime: 1000 * 10,
    });

export const fetchEventRounds = async (
    eventId: string
): Promise<EventRoundRecord[]> => {
    const { data, error } = await client
        .api.events({ eventId })
        .rounds.get();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data ?? [];
};

export const createEventRound = async ({
    eventId,
    ...input
}: CreateEventRoundInput): Promise<EventRoundRecord> => {
    const payload = removeUndefined(input);
    const { data, error } = await client
        .api.events({ eventId })
        .rounds.post(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const updateEventRound = async ({
    eventId,
    roundId,
    data,
}: UpdateEventRoundInput): Promise<EventRoundRecord> => {
    const payload = removeUndefined(data);
    const { data: updated, error } = await client
        .api.events({ eventId })
        .rounds({ roundId })
        .patch(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    if (!updated) {
        throw new Error("Round not found");
    }

    return updated;
};

export const deleteEventRound = async ({
    eventId,
    roundId,
}: DeleteEventRoundInput): Promise<DeleteResult> => {
    const { data, error } = await client
        .api.events({ eventId })
        .rounds({ roundId })
        .delete();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const eventRoundsQueryOptions = (eventId: string) =>
    queryOptions({
        queryKey: eventsKeys.rounds(eventId),
        queryFn: () => fetchEventRounds(eventId),
        enabled: eventId.length > 0,
        staleTime: 1000 * 10,
    });

export const fetchStations = async (
    eventId: string,
    filters?: StationFilters
): Promise<StationRecord[]> => {
    const query = filters ? removeUndefined(filters) : undefined;
    const args = query && Object.keys(query).length > 0 ? { query } : undefined;

    const { data, error } = await client
        .api.events({ eventId })
        .stations.get(args);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data ?? [];
};

export const createStation = async ({
    eventId,
    ...input
}: CreateStationInput): Promise<StationRecord> => {
    const payload = removeUndefined(input);
    const { data, error } = await client
        .api.events({ eventId })
        .stations.post(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const updateStation = async ({
    eventId,
    stationId,
    data,
}: UpdateStationInput): Promise<StationRecord> => {
    const payload = removeUndefined(data);
    const { data: updated, error } = await client
        .api.events({ eventId })
        .stations({ stationId })
        .patch(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    if (!updated) {
        throw new Error("Station not found");
    }

    return updated;
};

export const deleteStation = async ({
    eventId,
    stationId,
}: DeleteStationInput): Promise<DeleteResult> => {
    const { data, error } = await client
        .api.events({ eventId })
        .stations({ stationId })
        .delete();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const eventStationsQueryOptions = (
    eventId: string,
    filters?: StationFilters
) =>
    queryOptions({
        queryKey: eventsKeys.stations(eventId, filters?.roundId ?? null),
        queryFn: () => fetchStations(eventId, filters),
        enabled: eventId.length > 0,
        staleTime: 1000 * 10,
    });
