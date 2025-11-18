import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
    eventsQueryOptions,
    eventDetailQueryOptions,
    eventRolesQueryOptions,
    eventCategoriesQueryOptions,
    eventRoundsQueryOptions,
    eventStationsQueryOptions,
    type EventRecord,
    type EventStatus,
    type EventRoleRecord,
    type EventCategoryRecord,
    type EventRoundRecord,
    type StationRecord,
    type StationType,
} from "@/lib/events";
import { useEventsAdminMutations } from "@/hooks/useEventsAdmin";

const eventStatuses: EventStatus[] = ["draft", "live", "finished", "archived"];
const stationTypes: StationType[] = ["boulder", "lead", "speed"];

const statusBadge: Record<EventStatus, string> = {
    draft: "bg-slate-200 text-slate-700",
    live: "bg-emerald-200 text-emerald-700",
    finished: "bg-indigo-200 text-indigo-700",
    archived: "bg-rose-200 text-rose-700",
};

const blankEventForm = () => ({
    name: "",
    slug: "",
    location: "",
    startDate: "",
    endDate: "",
    status: "draft" as EventStatus,
});
const blankRoleForm = () => ({ userId: "", role: "" });
const blankCategoryForm = () => ({ name: "", shortCode: "", order: "" });
const blankRoundForm = () => ({ name: "", order: "", startTime: "", endTime: "" });
const blankStationForm = () => ({
    name: "",
    order: "",
    type: "boulder" as StationType,
    roundId: "",
});

const formatRange = (start: string, end: string) => {
    if (!start || !end) return "";
    const fmt = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
    return `${fmt.format(new Date(start))} → ${fmt.format(new Date(end))}`;
};

const toDateTimeInput = (value: string | null) => {
    if (!value) return "";
    const d = new Date(value);
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60 * 1000);
    return local.toISOString().slice(0, 16);
};

const fromDateTimeInput = (value: string) =>
    value.trim().length ? new Date(value).toISOString() : undefined;

const getErrorMessage = (error: unknown) => {
    if (!error) return null;
    if (error instanceof Error) return error.message;
    if (typeof error === "string") return error;
    if (typeof error === "object" && "message" in error) {
        return String((error as { message?: unknown }).message ?? "");
    }
    return null;
};

export default function EventsAdminPage() {
    const [statusFilter, setStatusFilter] = useState<EventStatus | "">("");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [editingEventId, setEditingEventId] = useState<string | null>(null);

    const [eventForm, setEventForm] = useState(blankEventForm);
    const [roleForm, setRoleForm] = useState(blankRoleForm);
    const [categoryForm, setCategoryForm] = useState(blankCategoryForm);
    const [roundForm, setRoundForm] = useState(blankRoundForm);
    const [stationForm, setStationForm] = useState(blankStationForm);

    const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
    const [editingRoundId, setEditingRoundId] = useState<string | null>(null);
    const [editingStationId, setEditingStationId] = useState<string | null>(null);
    const [stationRoundFilter, setStationRoundFilter] = useState<string>("");

    const eventsQuery = useQuery(
        eventsQueryOptions(statusFilter ? { status: statusFilter } : undefined)
    );

    const filteredEvents = useMemo(() => {
        if (!eventsQuery.data) return [] as EventRecord[];
        const term = searchTerm.trim().toLowerCase();
        return [...eventsQuery.data]
            .filter((event) => {
                if (!term) return true;
                return (
                    event.name.toLowerCase().includes(term) ||
                    event.slug.toLowerCase().includes(term) ||
                    event.location.toLowerCase().includes(term)
                );
            })
            .sort(
                (a, b) =>
                    new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
            );
    }, [eventsQuery.data, searchTerm]);

    useEffect(() => {
        if (!filteredEvents.length) {
            setSelectedEventId(null);
            return;
        }
        if (selectedEventId && filteredEvents.some((e) => e.id === selectedEventId)) {
            return;
        }
        setSelectedEventId(filteredEvents[0].id);
    }, [filteredEvents, selectedEventId]);

    const eventDetailQuery = useQuery({
        ...eventDetailQueryOptions(selectedEventId ?? ""),
        enabled: Boolean(selectedEventId),
    });
    const rolesQuery = useQuery({
        ...eventRolesQueryOptions(selectedEventId ?? ""),
        enabled: Boolean(selectedEventId),
    });
    const categoriesQuery = useQuery({
        ...eventCategoriesQueryOptions(selectedEventId ?? ""),
        enabled: Boolean(selectedEventId),
    });
    const roundsQuery = useQuery({
        ...eventRoundsQueryOptions(selectedEventId ?? ""),
        enabled: Boolean(selectedEventId),
    });
    const stationsQuery = useQuery({
        ...eventStationsQueryOptions(
            selectedEventId ?? "",
            stationRoundFilter ? { roundId: stationRoundFilter } : undefined
        ),
        enabled: Boolean(selectedEventId),
    });

    const {
        createEventMutation,
        updateEventMutation,
        deleteEventMutation,
        createRoleMutation,
        deleteRoleMutation,
        createCategoryMutation,
        updateCategoryMutation,
        deleteCategoryMutation,
        createRoundMutation,
        updateRoundMutation,
        deleteRoundMutation,
        createStationMutation,
        updateStationMutation,
        deleteStationMutation,
    } = useEventsAdminMutations({
        onEventSaved: () => {
            setEventForm(blankEventForm());
            setEditingEventId(null);
        },
        onRoleSaved: () => setRoleForm(blankRoleForm()),
        onCategorySaved: () => {
            setCategoryForm(blankCategoryForm());
            setEditingCategoryId(null);
        },
        onRoundSaved: () => {
            setRoundForm(blankRoundForm());
            setEditingRoundId(null);
        },
        onStationSaved: () => {
            setStationForm(blankStationForm());
            setEditingStationId(null);
        },
    });

    useEffect(() => {
        setRoleForm(blankRoleForm());
        setCategoryForm(blankCategoryForm());
        setRoundForm(blankRoundForm());
        setStationForm(blankStationForm());
        setEditingCategoryId(null);
        setEditingRoundId(null);
        setEditingStationId(null);
        setStationRoundFilter("");
    }, [selectedEventId]);

    const selectedEvent = eventDetailQuery.data ?? null;
    const sortedCategories = useMemo(
        () => (categoriesQuery.data ? [...categoriesQuery.data].sort((a, b) => a.order - b.order) : []),
        [categoriesQuery.data]
    );
    const sortedRounds = useMemo(
        () => (roundsQuery.data ? [...roundsQuery.data].sort((a, b) => a.order - b.order) : []),
        [roundsQuery.data]
    );
    const sortedStations = useMemo(
        () => (stationsQuery.data ? [...stationsQuery.data].sort((a, b) => a.order - b.order) : []),
        [stationsQuery.data]
    );

    const deletingEventId =
        typeof deleteEventMutation.variables === "string"
            ? deleteEventMutation.variables
            : null;

    const eventFormError =
        getErrorMessage(createEventMutation.error) ??
        getErrorMessage(updateEventMutation.error);
    const roleFormError = getErrorMessage(createRoleMutation.error);
    const categoryFormError =
        getErrorMessage(createCategoryMutation.error) ??
        getErrorMessage(updateCategoryMutation.error);
    const roundFormError =
        getErrorMessage(createRoundMutation.error) ??
        getErrorMessage(updateRoundMutation.error);
    const stationFormError =
        getErrorMessage(createStationMutation.error) ??
        getErrorMessage(updateStationMutation.error);

    const isEventFormValid =
        eventForm.name.trim() &&
        eventForm.slug.trim() &&
        eventForm.location.trim() &&
        eventForm.startDate &&
        eventForm.endDate;
    const isRoleFormValid = roleForm.userId.trim() && roleForm.role.trim();
    const isCategoryFormValid =
        categoryForm.name.trim() &&
        categoryForm.shortCode.trim() &&
        Number(categoryForm.order) > 0;
    const isRoundFormValid = roundForm.name.trim() && Number(roundForm.order) > 0;
    const isStationFormValid = stationForm.name.trim() && Number(stationForm.order) > 0;

    const handleEventSubmit = (evt: FormEvent) => {
        evt.preventDefault();
        const payload = {
            name: eventForm.name.trim(),
            slug: eventForm.slug.trim(),
            location: eventForm.location.trim(),
            startDate: eventForm.startDate,
            endDate: eventForm.endDate,
            status: eventForm.status,
        };
        if (editingEventId) {
            updateEventMutation.mutate({ eventId: editingEventId, data: payload });
        } else {
            createEventMutation.mutate(payload);
        }
    };

    const handleEventEdit = (record: EventRecord) => {
        setEditingEventId(record.id);
        setSelectedEventId(record.id);
        setEventForm({
            name: record.name,
            slug: record.slug,
            location: record.location,
            startDate: record.startDate,
            endDate: record.endDate,
            status: record.status,
        });
    };

    const handleEventDelete = (record: EventRecord) => {
        if (!window.confirm(`Delete ${record.name}?`)) return;
        deleteEventMutation.mutate(record.id, {
            onSuccess: () => {
                if (selectedEventId === record.id) {
                    setSelectedEventId(null);
                }
                if (editingEventId === record.id) {
                    setEditingEventId(null);
                    setEventForm(blankEventForm());
                }
            },
        });
    };

    const handleRoleSubmit = (evt: FormEvent) => {
        evt.preventDefault();
        if (!selectedEventId) return;
        createRoleMutation.mutate({
            eventId: selectedEventId,
            userId: roleForm.userId.trim(),
            role: roleForm.role.trim(),
        });
    };

    const handleRoleDelete = (role: EventRoleRecord) => {
        if (!window.confirm("Remove this assignment?")) return;
        deleteRoleMutation.mutate({ eventId: role.eventId, roleId: role.id });
    };

    const handleCategorySubmit = (evt: FormEvent) => {
        evt.preventDefault();
        if (!selectedEventId) return;
        const payload = {
            name: categoryForm.name.trim(),
            shortCode: categoryForm.shortCode.trim(),
            order: Number(categoryForm.order || 0),
        };
        if (editingCategoryId) {
            updateCategoryMutation.mutate({
                eventId: selectedEventId,
                categoryId: editingCategoryId,
                data: payload,
            });
        } else {
            createCategoryMutation.mutate({ eventId: selectedEventId, ...payload });
        }
    };

    const handleCategoryEdit = (category: EventCategoryRecord) => {
        setEditingCategoryId(category.id);
        setCategoryForm({
            name: category.name,
            shortCode: category.shortCode,
            order: String(category.order),
        });
    };

    const handleCategoryDelete = (category: EventCategoryRecord) => {
        if (!selectedEventId || !window.confirm("Delete this category?")) return;
        deleteCategoryMutation.mutate({ eventId: selectedEventId, categoryId: category.id });
    };

    const handleRoundSubmit = (evt: FormEvent) => {
        evt.preventDefault();
        if (!selectedEventId) return;
        const payload = {
            name: roundForm.name.trim(),
            order: Number(roundForm.order || 0),
            startTime: fromDateTimeInput(roundForm.startTime) ?? undefined,
            endTime: fromDateTimeInput(roundForm.endTime) ?? undefined,
        };
        if (editingRoundId) {
            updateRoundMutation.mutate({
                eventId: selectedEventId,
                roundId: editingRoundId,
                data: payload,
            });
        } else {
            createRoundMutation.mutate({ eventId: selectedEventId, ...payload });
        }
    };

    const handleRoundEdit = (round: EventRoundRecord) => {
        setEditingRoundId(round.id);
        setRoundForm({
            name: round.name,
            order: String(round.order),
            startTime: toDateTimeInput(round.startTime),
            endTime: toDateTimeInput(round.endTime),
        });
    };

    const handleRoundDelete = (round: EventRoundRecord) => {
        if (!selectedEventId || !window.confirm("Delete this round?")) return;
        deleteRoundMutation.mutate({ eventId: selectedEventId, roundId: round.id });
    };

    const handleStationSubmit = (evt: FormEvent) => {
        evt.preventDefault();
        if (!selectedEventId) return;
        const payload = {
            name: stationForm.name.trim(),
            order: Number(stationForm.order || 0),
            type: stationForm.type,
            roundId: stationForm.roundId || undefined,
        };
        if (editingStationId) {
            updateStationMutation.mutate({
                eventId: selectedEventId,
                stationId: editingStationId,
                data: payload,
            });
        } else {
            createStationMutation.mutate({ eventId: selectedEventId, ...payload });
        }
    };

    const handleStationEdit = (station: StationRecord) => {
        setEditingStationId(station.id);
        setStationForm({
            name: station.name,
            order: String(station.order),
            type: station.type,
            roundId: station.roundId ?? "",
        });
    };

    const handleStationDelete = (station: StationRecord) => {
        if (!selectedEventId || !window.confirm("Delete this station?")) return;
        deleteStationMutation.mutate({ eventId: selectedEventId, stationId: station.id });
    };

    return (
        <div className="p-4 md:p-6 space-y-6">
            <header className="space-y-2">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Admin • Events</p>
                <h1 className="text-2xl font-semibold">Events Control Panel</h1>
                <p className="text-sm text-slate-500">
                    Manage event metadata, assignments, categories, rounds, and stations.
                </p>
            </header>

            <div className="grid gap-6 xl:grid-cols-[2fr,3fr]">
                <section className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold">Events</h2>
                            <p className="text-sm text-slate-500">
                                {eventsQuery.data?.length ?? 0} loaded
                            </p>
                        </div>
                        <div className="flex gap-2 text-sm">
                            <select
                                value={statusFilter}
                                onChange={(evt) =>
                                    setStatusFilter(evt.target.value as EventStatus | "")
                                }
                                className="rounded-xl border border-slate-200 px-3 py-1"
                            >
                                <option value="">All statuses</option>
                                {eventStatuses.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="search"
                                placeholder="Search"
                                value={searchTerm}
                                onChange={(evt) => setSearchTerm(evt.target.value)}
                                className="rounded-xl border border-slate-200 px-3 py-1"
                            />
                        </div>
                    </div>
                    <div className="mt-4 max-h-[28rem] space-y-3 overflow-auto pr-1">
                        {eventsQuery.isLoading && (
                            <p className="text-sm text-slate-500">Loading events…</p>
                        )}
                        {eventsQuery.isError && (
                            <p className="text-sm text-rose-600">
                                {getErrorMessage(eventsQuery.error) ?? "Failed to load events"}
                            </p>
                        )}
                        {!eventsQuery.isLoading && filteredEvents.length === 0 && (
                            <p className="text-sm text-slate-500">
                                No events match the current filters.
                            </p>
                        )}
                        {filteredEvents.map((event) => {
                            const isSelected = selectedEventId === event.id;
                            return (
                                <div
                                    key={event.id}
                                    role="button"
                                    onClick={() => setSelectedEventId(event.id)}
                                    className={`rounded-2xl border px-4 py-3 transition hover:border-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-slate-800 ${
                                        isSelected
                                            ? "border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-slate-800/60"
                                            : "border-slate-200 dark:border-slate-800"
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-semibold">{event.name}</p>
                                            <p className="text-xs text-slate-500">
                                                {event.slug} • {event.location}
                                            </p>
                                        </div>
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusBadge[event.status]}`}
                                        >
                                            {event.status}
                                        </span>
                                    </div>
                                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                                        <span>{formatRange(event.startDate, event.endDate)}</span>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                className="text-indigo-600 hover:underline"
                                                onClick={(evt) => {
                                                    evt.stopPropagation();
                                                    handleEventEdit(event);
                                                }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="text-rose-600 hover:underline"
                                                disabled={deletingEventId === event.id}
                                                onClick={(evt) => {
                                                    evt.stopPropagation();
                                                    handleEventDelete(event);
                                                }}
                                            >
                                                {deletingEventId === event.id ? "Deleting…" : "Delete"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">
                                {editingEventId ? "Edit Event" : "Create Event"}
                            </h2>
                            <p className="text-sm text-slate-500">Define core event metadata.</p>
                        </div>
                        {editingEventId && (
                            <button
                                type="button"
                                className="text-sm text-slate-500 hover:text-slate-800"
                                onClick={() => {
                                    setEditingEventId(null);
                                    setEventForm(blankEventForm());
                                }}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                    <form onSubmit={handleEventSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
                        <label className="text-sm font-medium">
                            Name
                            <input
                                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                value={eventForm.name}
                                onChange={(evt) =>
                                    setEventForm((prev) => ({ ...prev, name: evt.target.value }))
                                }
                                required
                            />
                        </label>
                        <label className="text-sm font-medium">
                            Slug
                            <input
                                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                value={eventForm.slug}
                                onChange={(evt) =>
                                    setEventForm((prev) => ({ ...prev, slug: evt.target.value }))
                                }
                                required
                            />
                        </label>
                        <label className="text-sm font-medium">
                            Location
                            <input
                                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                value={eventForm.location}
                                onChange={(evt) =>
                                    setEventForm((prev) => ({ ...prev, location: evt.target.value }))
                                }
                                required
                            />
                        </label>
                        <label className="text-sm font-medium">
                            Status
                            <select
                                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                value={eventForm.status}
                                onChange={(evt) =>
                                    setEventForm((prev) => ({
                                        ...prev,
                                        status: evt.target.value as EventStatus,
                                    }))
                                }
                            >
                                {eventStatuses.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="text-sm font-medium">
                            Start Date
                            <input
                                type="date"
                                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                value={eventForm.startDate}
                                onChange={(evt) =>
                                    setEventForm((prev) => ({ ...prev, startDate: evt.target.value }))
                                }
                                required
                            />
                        </label>
                        <label className="text-sm font-medium">
                            End Date
                            <input
                                type="date"
                                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                value={eventForm.endDate}
                                onChange={(evt) =>
                                    setEventForm((prev) => ({ ...prev, endDate: evt.target.value }))
                                }
                                required
                            />
                        </label>
                        <div className="sm:col-span-2">
                            <button
                                type="submit"
                                disabled={
                                    !isEventFormValid ||
                                    createEventMutation.isPending ||
                                    updateEventMutation.isPending
                                }
                                className="w-full rounded-xl bg-indigo-600 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-indigo-300"
                            >
                                {editingEventId
                                    ? updateEventMutation.isPending
                                        ? "Updating…"
                                        : "Update Event"
                                    : createEventMutation.isPending
                                      ? "Creating…"
                                      : "Create Event"}
                            </button>
                            {eventFormError && (
                                <p className="mt-2 text-sm text-rose-600">{eventFormError}</p>
                            )}
                        </div>
                    </form>
                    {selectedEvent && (
                        <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/30">
                            <p className="font-semibold">Current Selection</p>
                            <p className="text-slate-500">{selectedEvent.name}</p>
                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs uppercase text-slate-400">Timeline</p>
                                    <p>{formatRange(selectedEvent.startDate, selectedEvent.endDate)}</p>
                                </div>
                                <div>
                                    <p className="text-xs uppercase text-slate-400">Updated</p>
                                    <p>
                                        {new Intl.DateTimeFormat(undefined, {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        }).format(new Date(selectedEvent.updatedAt))}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            </div>

            {!selectedEventId ? (
                <p className="rounded-2xl border border-dashed border-slate-300 bg-white/40 p-6 text-center text-sm text-slate-500">
                    Select or create an event to manage its details.
                </p>
            ) : (
                <div className="space-y-6">
                    <section className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="lg:w-1/2">
                                <h3 className="text-lg font-semibold">Roles</h3>
                                <p className="text-sm text-slate-500">
                                    Assign internal staff to the selected event.
                                </p>
                                <form onSubmit={handleRoleSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
                                    <label className="text-sm font-medium">
                                        User ID
                                        <input
                                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                            value={roleForm.userId}
                                            onChange={(evt) =>
                                                setRoleForm((prev) => ({
                                                    ...prev,
                                                    userId: evt.target.value,
                                                }))
                                            }
                                            required
                                        />
                                    </label>
                                    <label className="text-sm font-medium">
                                        Role
                                        <input
                                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                            value={roleForm.role}
                                            onChange={(evt) =>
                                                setRoleForm((prev) => ({
                                                    ...prev,
                                                    role: evt.target.value,
                                                }))
                                            }
                                            required
                                        />
                                    </label>
                                    <div className="sm:col-span-2">
                                        <button
                                            type="submit"
                                            disabled={!isRoleFormValid || createRoleMutation.isPending}
                                            className="w-full rounded-xl bg-slate-900 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-500"
                                        >
                                            {createRoleMutation.isPending ? "Saving…" : "Add Role"}
                                        </button>
                                        {roleFormError && (
                                            <p className="mt-2 text-sm text-rose-600">{roleFormError}</p>
                                        )}
                                    </div>
                                </form>
                            </div>
                            <div className="lg:w-1/2">
                                <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                                    Assigned Roles
                                </h4>
                                <div className="mt-2 max-h-64 space-y-2 overflow-auto pr-1 text-sm">
                                    {rolesQuery.isLoading && (
                                        <p className="text-slate-500">Loading…</p>
                                    )}
                                    {rolesQuery.isError && (
                                        <p className="text-rose-600">
                                            {getErrorMessage(rolesQuery.error) ?? "Failed to load roles"}
                                        </p>
                                    )}
                                    {(rolesQuery.data ?? []).map((role) => (
                                        <div
                                            key={role.id}
                                            className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2"
                                        >
                                            <div>
                                                <p className="font-medium">{role.role}</p>
                                                <p className="text-xs text-slate-500">{role.userId}</p>
                                            </div>
                                            <button
                                                type="button"
                                                className="text-xs text-rose-600 hover:underline"
                                                onClick={() => handleRoleDelete(role)}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                    {rolesQuery.data?.length === 0 && !rolesQuery.isLoading && (
                                        <p className="text-slate-500">No assignments yet.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <section className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold">Categories</h3>
                                    <p className="text-sm text-slate-500">
                                        Define competition divisions.
                                    </p>
                                </div>
                                {editingCategoryId && (
                                    <button
                                        type="button"
                                        className="text-sm text-slate-500 hover:text-slate-800"
                                        onClick={() => {
                                            setEditingCategoryId(null);
                                            setCategoryForm(blankCategoryForm());
                                        }}
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                            <form className="mt-4 space-y-3" onSubmit={handleCategorySubmit}>
                                <label className="text-sm font-medium">
                                    Name
                                    <input
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={categoryForm.name}
                                        onChange={(evt) =>
                                            setCategoryForm((prev) => ({
                                                ...prev,
                                                name: evt.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </label>
                                <label className="text-sm font-medium">
                                    Short Code
                                    <input
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={categoryForm.shortCode}
                                        onChange={(evt) =>
                                            setCategoryForm((prev) => ({
                                                ...prev,
                                                shortCode: evt.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </label>
                                <label className="text-sm font-medium">
                                    Order
                                    <input
                                        type="number"
                                        min={1}
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={categoryForm.order}
                                        onChange={(evt) =>
                                            setCategoryForm((prev) => ({
                                                ...prev,
                                                order: evt.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </label>
                                <button
                                    type="submit"
                                    disabled={
                                        !isCategoryFormValid ||
                                        createCategoryMutation.isPending ||
                                        updateCategoryMutation.isPending
                                    }
                                    className="w-full rounded-xl bg-indigo-600 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-indigo-300"
                                >
                                    {editingCategoryId
                                        ? updateCategoryMutation.isPending
                                            ? "Updating…"
                                            : "Update Category"
                                        : createCategoryMutation.isPending
                                          ? "Saving…"
                                          : "Add Category"}
                                </button>
                                {categoryFormError && (
                                    <p className="text-sm text-rose-600">{categoryFormError}</p>
                                )}
                            </form>
                            <div className="mt-4 space-y-2 text-sm">
                                {categoriesQuery.isLoading && (
                                    <p className="text-slate-500">Loading…</p>
                                )}
                                {sortedCategories.map((category) => (
                                    <div
                                        key={category.id}
                                        className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                #{category.order} — {category.name}
                                            </p>
                                            <p className="text-xs text-slate-500">{category.shortCode}</p>
                                        </div>
                                        <div className="flex gap-2 text-xs">
                                            <button
                                                type="button"
                                                className="text-indigo-600 hover:underline"
                                                onClick={() => handleCategoryEdit(category)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="text-rose-600 hover:underline"
                                                onClick={() => handleCategoryDelete(category)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {sortedCategories.length === 0 && !categoriesQuery.isLoading && (
                                    <p className="text-slate-500">No categories yet.</p>
                                )}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold">Rounds</h3>
                                    <p className="text-sm text-slate-500">Control competition stages.</p>
                                </div>
                                {editingRoundId && (
                                    <button
                                        type="button"
                                        className="text-sm text-slate-500 hover:text-slate-800"
                                        onClick={() => {
                                            setEditingRoundId(null);
                                            setRoundForm(blankRoundForm());
                                        }}
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                            <form className="mt-4 space-y-3" onSubmit={handleRoundSubmit}>
                                <label className="text-sm font-medium">
                                    Name
                                    <input
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={roundForm.name}
                                        onChange={(evt) =>
                                            setRoundForm((prev) => ({
                                                ...prev,
                                                name: evt.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </label>
                                <label className="text-sm font-medium">
                                    Order
                                    <input
                                        type="number"
                                        min={1}
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={roundForm.order}
                                        onChange={(evt) =>
                                            setRoundForm((prev) => ({
                                                ...prev,
                                                order: evt.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </label>
                                <label className="text-sm font-medium">
                                    Start Time
                                    <input
                                        type="datetime-local"
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={roundForm.startTime}
                                        onChange={(evt) =>
                                            setRoundForm((prev) => ({
                                                ...prev,
                                                startTime: evt.target.value,
                                            }))
                                        }
                                    />
                                </label>
                                <label className="text-sm font-medium">
                                    End Time
                                    <input
                                        type="datetime-local"
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={roundForm.endTime}
                                        onChange={(evt) =>
                                            setRoundForm((prev) => ({
                                                ...prev,
                                                endTime: evt.target.value,
                                            }))
                                        }
                                    />
                                </label>
                                <button
                                    type="submit"
                                    disabled={
                                        !isRoundFormValid ||
                                        createRoundMutation.isPending ||
                                        updateRoundMutation.isPending
                                    }
                                    className="w-full rounded-xl bg-emerald-600 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-emerald-300"
                                >
                                    {editingRoundId
                                        ? updateRoundMutation.isPending
                                            ? "Updating…"
                                            : "Update Round"
                                        : createRoundMutation.isPending
                                          ? "Saving…"
                                          : "Add Round"}
                                </button>
                                {roundFormError && (
                                    <p className="text-sm text-rose-600">{roundFormError}</p>
                                )}
                            </form>
                            <div className="mt-4 space-y-2 text-sm">
                                {roundsQuery.isLoading && (
                                    <p className="text-slate-500">Loading…</p>
                                )}
                                {sortedRounds.map((round) => (
                                    <div
                                        key={round.id}
                                        className="rounded-xl border border-slate-200 p-3"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="font-medium">
                                                #{round.order} — {round.name}
                                            </p>
                                            <div className="flex gap-2 text-xs">
                                                <button
                                                    type="button"
                                                    className="text-indigo-600 hover:underline"
                                                    onClick={() => handleRoundEdit(round)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="text-rose-600 hover:underline"
                                                    onClick={() => handleRoundDelete(round)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                        {(round.startTime || round.endTime) && (
                                            <p className="mt-1 text-xs text-slate-500">
                                                {round.startTime &&
                                                    new Date(round.startTime).toLocaleString()}
                                                {round.endTime && (
                                                    <>
                                                        {round.startTime ? " → " : ""}
                                                        {new Date(
                                                            round.endTime
                                                        ).toLocaleString()}
                                                    </>
                                                )}
                                            </p>
                                        )}
                                    </div>
                                ))}
                                {sortedRounds.length === 0 && !roundsQuery.isLoading && (
                                    <p className="text-slate-500">No rounds configured.</p>
                                )}
                            </div>
                        </section>
                    </div>

                    <section className="rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold">Stations</h3>
                                <p className="text-sm text-slate-500">
                                    Configure judging stations per round.
                                </p>
                            </div>
                            {editingStationId && (
                                <button
                                    type="button"
                                    className="text-sm text-slate-500 hover:text-slate-800"
                                    onClick={() => {
                                        setEditingStationId(null);
                                        setStationForm(blankStationForm());
                                    }}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                        <div className="mt-4 grid gap-6 lg:grid-cols-[2fr,3fr]">
                            <form className="space-y-3" onSubmit={handleStationSubmit}>
                                <label className="text-sm font-medium">
                                    Name
                                    <input
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={stationForm.name}
                                        onChange={(evt) =>
                                            setStationForm((prev) => ({
                                                ...prev,
                                                name: evt.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </label>
                                <label className="text-sm font-medium">
                                    Order
                                    <input
                                        type="number"
                                        min={1}
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={stationForm.order}
                                        onChange={(evt) =>
                                            setStationForm((prev) => ({
                                                ...prev,
                                                order: evt.target.value,
                                            }))
                                        }
                                        required
                                    />
                                </label>
                                <label className="text-sm font-medium">
                                    Station Type
                                    <select
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={stationForm.type}
                                        onChange={(evt) =>
                                            setStationForm((prev) => ({
                                                ...prev,
                                                type: evt.target.value as StationType,
                                            }))
                                        }
                                    >
                                        {stationTypes.map((type) => (
                                            <option key={type} value={type}>
                                                {type}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className="text-sm font-medium">
                                    Round (optional)
                                    <select
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                                        value={stationForm.roundId}
                                        onChange={(evt) =>
                                            setStationForm((prev) => ({
                                                ...prev,
                                                roundId: evt.target.value,
                                            }))
                                        }
                                    >
                                        <option value="">Unassigned</option>
                                        {sortedRounds.map((round) => (
                                            <option key={round.id} value={round.id}>
                                                #{round.order} — {round.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <button
                                    type="submit"
                                    disabled={
                                        !isStationFormValid ||
                                        createStationMutation.isPending ||
                                        updateStationMutation.isPending
                                    }
                                    className="w-full rounded-xl bg-slate-900 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-500"
                                >
                                    {editingStationId
                                        ? updateStationMutation.isPending
                                            ? "Updating…"
                                            : "Update Station"
                                        : createStationMutation.isPending
                                          ? "Saving…"
                                          : "Add Station"}
                                </button>
                                {stationFormError && (
                                    <p className="text-sm text-rose-600">{stationFormError}</p>
                                )}
                            </form>

                            <div>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                                        Stations
                                    </h4>
                                    <select
                                        value={stationRoundFilter}
                                        onChange={(evt) => setStationRoundFilter(evt.target.value)}
                                        className="rounded-xl border border-slate-200 px-3 py-1 text-sm"
                                    >
                                        <option value="">All rounds</option>
                                        {sortedRounds.map((round) => (
                                            <option key={round.id} value={round.id}>
                                                #{round.order} — {round.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="mt-3 max-h-72 space-y-2 overflow-auto pr-1 text-sm">
                                    {stationsQuery.isLoading && (
                                        <p className="text-slate-500">Loading…</p>
                                    )}
                                    {stationsQuery.isError && (
                                        <p className="text-rose-600">
                                            {getErrorMessage(stationsQuery.error) ??
                                                "Failed to load stations"}
                                        </p>
                                    )}
                                    {sortedStations.map((station) => {
                                        const roundOrder = station.roundId
                                            ? sortedRounds.find((round) => round.id === station.roundId)?.order
                                            : null;
                                        return (
                                            <div
                                                key={station.id}
                                                className="rounded-xl border border-slate-200 px-3 py-2"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="font-medium">
                                                            #{station.order} — {station.name}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {station.type}
                                                            {roundOrder !== null && (
                                                                <span> • Round #{roundOrder}</span>
                                                            )}
                                                        </p>
                                                    </div>
                                                    <div className="flex gap-2 text-xs">
                                                        <button
                                                            type="button"
                                                            className="text-indigo-600 hover:underline"
                                                            onClick={() => handleStationEdit(station)}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="text-rose-600 hover:underline"
                                                            onClick={() => handleStationDelete(station)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {sortedStations.length === 0 && !stationsQuery.isLoading && (
                                        <p className="text-slate-500">No stations yet.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
