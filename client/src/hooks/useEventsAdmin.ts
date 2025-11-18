import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
    createEvent,
    updateEvent,
    deleteEvent,
    createEventRole,
    deleteEventRole,
    createEventCategory,
    updateEventCategory,
    deleteEventCategory,
    createEventRound,
    updateEventRound,
    deleteEventRound,
    createStation,
    updateStation,
    deleteStation,
    eventsKeys,
} from "@/lib/events";

type UseEventsAdminMutationsOptions = {
    onEventSaved?: () => void;
    onRoleSaved?: () => void;
    onCategorySaved?: () => void;
    onRoundSaved?: () => void;
    onStationSaved?: () => void;
};

export const useEventsAdminMutations = (
    options: UseEventsAdminMutationsOptions = {}
) => {
    const queryClient = useQueryClient();

    const invalidateEvents = () =>
        queryClient.invalidateQueries({ queryKey: eventsKeys.root });
    const invalidateEventDetail = (eventId: string) => {
        queryClient.invalidateQueries({ queryKey: eventsKeys.detail(eventId) });
    };
    const invalidateRoles = (eventId: string) => {
        queryClient.invalidateQueries({ queryKey: eventsKeys.roles(eventId) });
    };
    const invalidateCategories = (eventId: string) => {
        queryClient.invalidateQueries({
            queryKey: eventsKeys.categories(eventId),
        });
    };
    const invalidateRounds = (eventId: string) => {
        queryClient.invalidateQueries({ queryKey: eventsKeys.rounds(eventId) });
    };
    const invalidateStations = (eventId: string) => {
        queryClient.invalidateQueries({
            queryKey: eventsKeys.stationsIndex(eventId),
        });
    };

    const createEventMutation = useMutation({
        mutationFn: createEvent,
        onSuccess: (data) => {
            invalidateEvents();
            if (data?.id) {
                invalidateEventDetail(data.id);
            }
            options.onEventSaved?.();
        },
    });

    const updateEventMutation = useMutation({
        mutationFn: updateEvent,
        onSuccess: (_, variables) => {
            invalidateEvents();
            invalidateEventDetail(variables.eventId);
            options.onEventSaved?.();
        },
    });

    const deleteEventMutation = useMutation({
        mutationFn: deleteEvent,
        onSuccess: (_, eventId) => {
            invalidateEvents();
            queryClient.removeQueries({ queryKey: eventsKeys.detail(eventId) });
            queryClient.removeQueries({ queryKey: eventsKeys.roles(eventId) });
            queryClient.removeQueries({ queryKey: eventsKeys.categories(eventId) });
            queryClient.removeQueries({ queryKey: eventsKeys.rounds(eventId) });
            queryClient.removeQueries({ queryKey: eventsKeys.stationsIndex(eventId) });
        },
    });

    const createRoleMutation = useMutation({
        mutationFn: createEventRole,
        onSuccess: (_, variables) => {
            invalidateRoles(variables.eventId);
            options.onRoleSaved?.();
        },
    });

    const deleteRoleMutation = useMutation({
        mutationFn: deleteEventRole,
        onSuccess: (_, variables) => {
            invalidateRoles(variables.eventId);
        },
    });

    const createCategoryMutation = useMutation({
        mutationFn: createEventCategory,
        onSuccess: (_, variables) => {
            invalidateCategories(variables.eventId);
            options.onCategorySaved?.();
        },
    });

    const updateCategoryMutation = useMutation({
        mutationFn: updateEventCategory,
        onSuccess: (_, variables) => {
            invalidateCategories(variables.eventId);
            options.onCategorySaved?.();
        },
    });

    const deleteCategoryMutation = useMutation({
        mutationFn: deleteEventCategory,
        onSuccess: (_, variables) => {
            invalidateCategories(variables.eventId);
        },
    });

    const createRoundMutation = useMutation({
        mutationFn: createEventRound,
        onSuccess: (_, variables) => {
            invalidateRounds(variables.eventId);
            options.onRoundSaved?.();
        },
    });

    const updateRoundMutation = useMutation({
        mutationFn: updateEventRound,
        onSuccess: (_, variables) => {
            invalidateRounds(variables.eventId);
            options.onRoundSaved?.();
        },
    });

    const deleteRoundMutation = useMutation({
        mutationFn: deleteEventRound,
        onSuccess: (_, variables) => {
            invalidateRounds(variables.eventId);
            invalidateStations(variables.eventId);
        },
    });

    const createStationMutation = useMutation({
        mutationFn: createStation,
        onSuccess: (_, variables) => {
            invalidateStations(variables.eventId);
            options.onStationSaved?.();
        },
    });

    const updateStationMutation = useMutation({
        mutationFn: updateStation,
        onSuccess: (_, variables) => {
            invalidateStations(variables.eventId);
            options.onStationSaved?.();
        },
    });

    const deleteStationMutation = useMutation({
        mutationFn: deleteStation,
        onSuccess: (_, variables) => {
            invalidateStations(variables.eventId);
        },
    });

    return {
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
    };
};
