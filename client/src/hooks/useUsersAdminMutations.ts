import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
    assignRole,
    createRole,
    createUser,
    deleteRole,
    deleteUser,
    removeRoleAssignment,
    rolesKeys,
    updateRole,
    updateUser,
    usersKeys,
    roleAssignmentsKeys,
} from "@/lib/users";

type UseUsersAdminMutationsOptions = {
    onUserSaved?: () => void;
    onRoleSaved?: () => void;
    onRoleAssigned?: () => void;
};

export const useUsersAdminMutations = (
    options: UseUsersAdminMutationsOptions = {}
) => {
    const queryClient = useQueryClient();

    const invalidateUsers = () =>
        queryClient.invalidateQueries({ queryKey: usersKeys.all });
    const invalidateRoles = () =>
        queryClient.invalidateQueries({ queryKey: rolesKeys.all });
    const invalidateAssignments = () =>
        queryClient.invalidateQueries({ queryKey: roleAssignmentsKeys.all });

    const createUserMutation = useMutation({
        mutationFn: createUser,
        onSuccess: () => {
            invalidateUsers();
            options.onUserSaved?.();
        },
    });

    const updateUserMutation = useMutation({
        mutationFn: updateUser,
        onSuccess: () => {
            invalidateUsers();
            options.onUserSaved?.();
        },
    });

    const deleteUserMutation = useMutation({
        mutationFn: deleteUser,
        onSuccess: () => {
            invalidateUsers();
            invalidateAssignments();
        },
    });

    const createRoleMutation = useMutation({
        mutationFn: createRole,
        onSuccess: () => {
            invalidateRoles();
            options.onRoleSaved?.();
        },
    });

    const updateRoleMutation = useMutation({
        mutationFn: updateRole,
        onSuccess: () => {
            invalidateRoles();
            options.onRoleSaved?.();
        },
    });

    const deleteRoleMutation = useMutation({
        mutationFn: deleteRole,
        onSuccess: () => {
            invalidateRoles();
            invalidateAssignments();
        },
    });

    const assignRoleMutation = useMutation({
        mutationFn: assignRole,
        onSuccess: () => {
            invalidateAssignments();
            options.onRoleAssigned?.();
        },
    });

    const removeAssignmentMutation = useMutation({
        mutationFn: removeRoleAssignment,
        onSuccess: () => {
            invalidateAssignments();
        },
    });

    return {
        createUserMutation,
        updateUserMutation,
        deleteUserMutation,
        createRoleMutation,
        updateRoleMutation,
        deleteRoleMutation,
        assignRoleMutation,
        removeAssignmentMutation,
    };
};
