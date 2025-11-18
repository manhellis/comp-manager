import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
    roleAssignmentsQueryOptions,
    rolesQueryOptions,
    usersQueryOptions,
    type CreateRoleInput,
    type CreateUserInput,
    type RoleRecord,
    type UserRecord,
} from "@/lib/users";
import { useUsersAdminMutations } from "@/hooks/useUsersAdminMutations";

type UserFormValues = {
    name: string;
    email: string;
    passwordHash: string;
    isActive: boolean;
};

const blankUserFormValues: UserFormValues = {
    name: "",
    email: "",
    passwordHash: "",
    isActive: true,
};

type RoleFormValues = {
    name: string;
    description: string;
};

const blankRoleFormValues: RoleFormValues = {
    name: "",
    description: "",
};

export default function TestPage() {
    const [userFormValues, setUserFormValues] = useState<UserFormValues>({
        ...blankUserFormValues,
    });
    const [roleFormValues, setRoleFormValues] = useState<RoleFormValues>({
        ...blankRoleFormValues,
    });
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [assignmentUserId, setAssignmentUserId] = useState("");
    const [assignmentRoleId, setAssignmentRoleId] = useState("");

    const usersQuery = useQuery(usersQueryOptions());
    const rolesQuery = useQuery(rolesQueryOptions());
    const assignmentsQuery = useQuery(roleAssignmentsQueryOptions());

    const resetUserForm = () => {
        setUserFormValues({ ...blankUserFormValues });
        setEditingUserId(null);
    };

    const resetRoleForm = () => {
        setRoleFormValues({ ...blankRoleFormValues });
        setEditingRoleId(null);
    };

    const {
        createUserMutation,
        updateUserMutation,
        deleteUserMutation,
        createRoleMutation,
        updateRoleMutation,
        deleteRoleMutation,
        assignRoleMutation,
        removeAssignmentMutation,
    } = useUsersAdminMutations({
        onUserSaved: resetUserForm,
        onRoleSaved: resetRoleForm,
        onRoleAssigned: () => setAssignmentRoleId(""),
    });

    const filteredUsers = useMemo(() => {
        if (!usersQuery.data) return [];
        const term = searchTerm.trim().toLowerCase();

        return [...usersQuery.data]
            .filter((user) => {
                if (!term) return true;
                return (
                    user.name.toLowerCase().includes(term) ||
                    user.email.toLowerCase().includes(term)
                );
            })
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            );
    }, [usersQuery.data, searchTerm]);

    const totals = useMemo(() => {
        const total = filteredUsers.length;
        const active = filteredUsers.filter((user) => user.isActive).length;
        return { total, active };
    }, [filteredUsers]);

    const formatDate = useMemo(
        () =>
            new Intl.DateTimeFormat(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
            }),
        []
    );

    const rolesById = useMemo(() => {
        const map = new Map<string, RoleRecord>();
        for (const role of rolesQuery.data ?? []) {
            map.set(role.id, role);
        }
        return map;
    }, [rolesQuery.data]);

    const userRolesMap = useMemo(() => {
        const map = new Map<string, string[]>();
        for (const assignment of assignmentsQuery.data ?? []) {
            const list = map.get(assignment.userId) ?? [];
            list.push(assignment.roleId);
            map.set(assignment.userId, list);
        }
        return map;
    }, [assignmentsQuery.data]);

    const selectedAssignmentUser =
        usersQuery.data?.find((user) => user.id === assignmentUserId) ?? null;

    const assignedRoleIds = assignmentUserId
        ? userRolesMap.get(assignmentUserId) ?? []
        : [];

    const assignedRoleRecords = assignedRoleIds
        .map((roleId) => rolesById.get(roleId))
        .filter((role): role is RoleRecord => Boolean(role));

    const assignmentDuplicate =
        assignmentUserId !== "" &&
        assignmentRoleId !== "" &&
        assignedRoleIds.includes(assignmentRoleId);

    const userFormError =
        (createUserMutation.error ?? updateUserMutation.error) ?? null;
    const roleFormError =
        (createRoleMutation.error ?? updateRoleMutation.error) ?? null;
    const assignmentError =
        (assignRoleMutation.error ?? removeAssignmentMutation.error) ?? null;

    const isUserSaving =
        createUserMutation.isPending || updateUserMutation.isPending;
    const isRoleSaving =
        createRoleMutation.isPending || updateRoleMutation.isPending;
    const isAssigning = assignRoleMutation.isPending;

    const deletingUserId =
        typeof deleteUserMutation.variables === "string"
            ? deleteUserMutation.variables
            : null;
    const deletingRoleId =
        typeof deleteRoleMutation.variables === "string"
            ? deleteRoleMutation.variables
            : null;
    const removingAssignment = removeAssignmentMutation.variables ?? null;

    const isUserFormValid =
        userFormValues.name.trim().length > 0 &&
        userFormValues.email.trim().length > 0;
    const isRoleFormValid = roleFormValues.name.trim().length > 0;
    const canAssignRole =
        assignmentUserId !== "" &&
        assignmentRoleId !== "" &&
        !assignmentDuplicate;

    const startUserEdit = (user: UserRecord) => {
        setEditingUserId(user.id);
        setUserFormValues({
            name: user.name,
            email: user.email,
            passwordHash: user.passwordHash ?? "",
            isActive: user.isActive,
        });
    };

    const startRoleEdit = (role: RoleRecord) => {
        setEditingRoleId(role.id);
        setRoleFormValues({
            name: role.name,
            description: role.description ?? "",
        });
    };

    const handleDeleteUser = (user: UserRecord) => {
        const confirmed = window.confirm(
            `Delete ${user.name}? This cannot be undone.`
        );
        if (!confirmed) return;

        deleteUserMutation.mutate(user.id, {
            onSuccess: () => {
                if (assignmentUserId === user.id) {
                    setAssignmentUserId("");
                }
                if (editingUserId === user.id) {
                    resetUserForm();
                }
            },
        });
    };

    const handleDeleteRole = (role: RoleRecord) => {
        const confirmed = window.confirm(
            `Delete the role "${role.name}"? This will remove it from all users.`
        );
        if (!confirmed) return;

        deleteRoleMutation.mutate(role.id, {
            onSuccess: () => {
                if (assignmentRoleId === role.id) {
                    setAssignmentRoleId("");
                }
                if (editingRoleId === role.id) {
                    resetRoleForm();
                }
            },
        });
    };

    const handleUserSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const payload = buildUserPayload(userFormValues);

        if (editingUserId) {
            updateUserMutation.mutate({ id: editingUserId, data: payload });
            return;
        }

        createUserMutation.mutate(payload);
    };

    const handleRoleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const payload = buildRolePayload(roleFormValues);

        if (editingRoleId) {
            updateRoleMutation.mutate({ id: editingRoleId, data: payload });
            return;
        }

        createRoleMutation.mutate(payload);
    };

    const handleAssignmentSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!canAssignRole) return;
        assignRoleMutation.mutate({
            userId: assignmentUserId,
            roleId: assignmentRoleId,
        });
    };

    const handleRemoveAssignment = (roleId: string) => {
        if (!assignmentUserId) return;
        removeAssignmentMutation.mutate({
            userId: assignmentUserId,
            roleId,
        });
    };

    return (
        <main className="mx-auto flex max-w-6xl flex-col gap-8 p-6">
            <section className="space-y-3">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
                    Administration
                </p>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-semibold">
                            Users & Roles Command Center
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-300">
                            Full CRUD for accounts, global roles, and
                            assignments powered by Eden + TanStack Query.
                        </p>
                    </div>
                    <div className="flex gap-3 text-sm">
                        <span className="rounded-full bg-emerald-100 px-4 py-1 font-medium text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
                            Active: {totals.active}
                        </span>
                        <span className="rounded-full bg-slate-200 px-4 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-100">
                            Total: {totals.total}
                        </span>
                    </div>
                </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[360px,1fr]">
                <form
                    onSubmit={handleUserSubmit}
                    className="space-y-5 rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-lg shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-semibold">
                                {editingUserId ? "Edit user" : "Create user"}
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {editingUserId
                                    ? "Update fields and persist with a PATCH."
                                    : "Provide details to register a new admin."}
                            </p>
                        </div>
                        {editingUserId && (
                            <button
                                type="button"
                                onClick={resetUserForm}
                                className="text-sm text-indigo-600 hover:underline"
                            >
                                Cancel
                            </button>
                        )}
                    </div>

                    <label className="space-y-1 text-sm font-medium">
                        <span>Name</span>
                        <input
                            type="text"
                            required
                            value={userFormValues.name}
                            onChange={(event) =>
                                setUserFormValues((prev) => ({
                                    ...prev,
                                    name: event.target.value,
                                }))
                            }
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            placeholder="Taylor Admin"
                        />
                    </label>

                    <label className="space-y-1 text-sm font-medium">
                        <span>Email</span>
                        <input
                            type="email"
                            required
                            value={userFormValues.email}
                            onChange={(event) =>
                                setUserFormValues((prev) => ({
                                    ...prev,
                                    email: event.target.value,
                                }))
                            }
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            placeholder="admin@email.com"
                        />
                    </label>

                    <label className="space-y-1 text-sm font-medium">
                        <span>Password Hash (optional)</span>
                        <input
                            type="text"
                            value={userFormValues.passwordHash}
                            onChange={(event) =>
                                setUserFormValues((prev) => ({
                                    ...prev,
                                    passwordHash: event.target.value,
                                }))
                            }
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            placeholder="bcrypt$..."
                        />
                    </label>

                    <label className="flex items-center gap-3 text-sm font-medium">
                        <input
                            type="checkbox"
                            className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700"
                            checked={userFormValues.isActive}
                            onChange={(event) =>
                                setUserFormValues((prev) => ({
                                    ...prev,
                                    isActive: event.target.checked,
                                }))
                            }
                        />
                        Active account
                    </label>

                    {userFormError instanceof Error && (
                        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-200">
                            {userFormError.message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={!isUserFormValid || isUserSaving}
                        className="w-full rounded-xl bg-indigo-600 py-2 text-base font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-300"
                    >
                        {isUserSaving
                            ? "Saving..."
                            : editingUserId
                                ? "Save changes"
                                : "Create user"}
                    </button>
                </form>

                <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-lg shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-semibold">
                                Directory
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Users with assigned roles from Eden + TanStack Query.
                            </p>
                        </div>
                        <input
                            type="search"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                            placeholder="Search name or email"
                            className="w-full min-w-52 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white lg:w-auto"
                        />
                    </div>

                    {deleteUserMutation.error instanceof Error && (
                        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-200">
                            {deleteUserMutation.error.message}
                        </p>
                    )}

                    <div className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
                            <thead className="bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Name</th>
                                    <th className="px-4 py-3 font-medium">Email</th>
                                    <th className="px-4 py-3 font-medium">Roles</th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Created
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                {usersQuery.isPending && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-6 text-center text-slate-500"
                                        >
                                            Loading users...
                                        </td>
                                    </tr>
                                )}
                                {!usersQuery.isPending && filteredUsers.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-6 text-center text-slate-500"
                                        >
                                            {searchTerm
                                                ? "No users match this search."
                                                : "No users found yet."}
                                        </td>
                                    </tr>
                                )}
                                {filteredUsers.map((user) => {
                                    const roleIds = userRolesMap.get(user.id) ?? [];
                                    const roleLabels = roleIds
                                        .map((roleId) => rolesById.get(roleId))
                                        .filter((role): role is RoleRecord => Boolean(role));

                                    return (
                                        <tr
                                            key={user.id}
                                            className="bg-white/80 dark:bg-transparent"
                                        >
                                            <td className="px-4 py-3 font-medium">
                                                {user.name}
                                            </td>
                                            <td className="px-4 py-3 text-slate-500 dark:text-slate-300">
                                                {user.email}
                                            </td>
                                            <td className="px-4 py-3">
                                                {roleLabels.length > 0 ? (
                                                    <div className="flex flex-wrap gap-2">
                                                        {roleLabels.map((role) => (
                                                            <span
                                                                key={`${user.id}-${role.id}`}
                                                                className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-200"
                                                            >
                                                                {role.name}
                                                            </span>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-slate-400">
                                                        No roles
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                        user.isActive
                                                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300"
                                                            : "bg-slate-200 text-slate-600 dark:bg-slate-700/60 dark:text-slate-200"
                                                    }`}
                                                >
                                                    {user.isActive ? "Active" : "Disabled"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-slate-500 dark:text-slate-300">
                                                {formatDate.format(
                                                    new Date(user.createdAt)
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap gap-3 text-sm">
                                                    <button
                                                        type="button"
                                                        onClick={() => startUserEdit(user)}
                                                        className="font-medium text-indigo-600 hover:underline disabled:text-slate-400"
                                                        disabled={isUserSaving}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setAssignmentUserId(user.id);
                                                        }}
                                                        className="font-medium text-slate-600 hover:underline dark:text-slate-300"
                                                    >
                                                        Roles
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteUser(user)}
                                                        className="font-medium text-red-600 hover:underline disabled:text-slate-400"
                                                        disabled={
                                                            deleteUserMutation.isPending &&
                                                            deletingUserId === user.id
                                                        }
                                                    >
                                                        {deleteUserMutation.isPending &&
                                                        deletingUserId === user.id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-lg shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-900/60">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-semibold">
                                {editingRoleId ? "Edit role" : "Create role"}
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Define reusable global RBAC buckets.
                            </p>
                        </div>
                        {editingRoleId && (
                            <button
                                type="button"
                                onClick={resetRoleForm}
                                className="text-sm text-indigo-600 hover:underline"
                            >
                                Cancel
                            </button>
                        )}
                    </div>

                    <form onSubmit={handleRoleSubmit} className="space-y-4">
                        <label className="space-y-1 text-sm font-medium">
                            <span>Name</span>
                            <input
                                type="text"
                                required
                                value={roleFormValues.name}
                                onChange={(event) =>
                                    setRoleFormValues((prev) => ({
                                        ...prev,
                                        name: event.target.value,
                                    }))
                                }
                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                placeholder="event_admin"
                            />
                        </label>

                        <label className="space-y-1 text-sm font-medium">
                            <span>Description</span>
                            <textarea
                                value={roleFormValues.description}
                                onChange={(event) =>
                                    setRoleFormValues((prev) => ({
                                        ...prev,
                                        description: event.target.value,
                                    }))
                                }
                                rows={3}
                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-base text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                placeholder="Head judge with full override powers"
                            />
                        </label>

                        {roleFormError instanceof Error && (
                            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-200">
                                {roleFormError.message}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={!isRoleFormValid || isRoleSaving}
                            className="w-full rounded-xl bg-indigo-600 py-2 text-base font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-300"
                        >
                            {isRoleSaving
                                ? "Saving..."
                                : editingRoleId
                                    ? "Save role"
                                    : "Create role"}
                        </button>
                    </form>

                    <div className="rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            Roles ({rolesQuery.data?.length ?? 0})
                        </div>
                        <div className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
                            {rolesQuery.isPending && (
                                <p className="px-4 py-4 text-slate-500">Loading roles...</p>
                            )}
                            {!rolesQuery.isPending &&
                                (rolesQuery.data?.length ?? 0) === 0 && (
                                    <p className="px-4 py-4 text-slate-500">
                                        No roles created yet.
                                    </p>
                                )}
                            {rolesQuery.data?.map((role) => (
                                <div
                                    key={role.id}
                                    className="flex items-center justify-between gap-4 px-4 py-3"
                                >
                                    <div>
                                        <p className="font-semibold">{role.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {role.description ?? "No description"}
                                        </p>
                                    </div>
                                    <div className="flex gap-3 text-xs font-semibold">
                                        <button
                                            type="button"
                                            className="text-indigo-600 hover:underline disabled:text-slate-400"
                                            onClick={() => startRoleEdit(role)}
                                            disabled={isRoleSaving}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="text-red-600 hover:underline disabled:text-slate-400"
                                            onClick={() => handleDeleteRole(role)}
                                            disabled={
                                                deleteRoleMutation.isPending &&
                                                deletingRoleId === role.id
                                            }
                                        >
                                            {deleteRoleMutation.isPending &&
                                            deletingRoleId === role.id
                                                ? "Deleting..."
                                                : "Delete"}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    {deleteRoleMutation.error instanceof Error && (
                        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-200">
                            {deleteRoleMutation.error.message}
                        </p>
                    )}
                </div>

                <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-lg shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-900/60">
                    <div>
                        <h2 className="text-xl font-semibold">Role assignments</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {selectedAssignmentUser
                                ? `Managing roles for ${selectedAssignmentUser.name}.`
                                : "Choose a user to edit their roles."}
                        </p>
                    </div>

                    <form
                        onSubmit={handleAssignmentSubmit}
                        className="space-y-4 rounded-xl border border-slate-200/80 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-950/40"
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="space-y-1 text-sm font-medium">
                                <span>User</span>
                                <select
                                    value={assignmentUserId}
                                    onChange={(event) =>
                                        setAssignmentUserId(event.target.value)
                                    }
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                >
                                    <option value="">Select a user</option>
                                    {usersQuery.data?.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="space-y-1 text-sm font-medium">
                                <span>Role</span>
                                <select
                                    value={assignmentRoleId}
                                    onChange={(event) =>
                                        setAssignmentRoleId(event.target.value)
                                    }
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                    disabled={rolesQuery.isPending}
                                >
                                    <option value="">Select a role</option>
                                    {rolesQuery.data?.map((role) => (
                                        <option key={role.id} value={role.id}>
                                            {role.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        {assignmentError instanceof Error && (
                            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-200">
                                {assignmentError.message}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={!canAssignRole || isAssigning}
                            className="w-full rounded-xl bg-indigo-600 py-2 text-base font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-300"
                        >
                            {isAssigning ? "Assigning..." : "Assign role"}
                        </button>
                    </form>

                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                            Assigned roles
                        </h3>
                        {assignmentUserId === "" && (
                            <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                Select a user to view and manage assignments.
                            </p>
                        )}
                        {assignmentUserId !== "" && assignedRoleRecords.length === 0 && (
                            <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                                No roles assigned yet.
                            </p>
                        )}
                        {assignedRoleRecords.length > 0 && (
                            <ul className="space-y-3">
                                {assignedRoleRecords.map((role) => {
                                    const isRemoving =
                                        removingAssignment?.userId === assignmentUserId &&
                                        removingAssignment?.roleId === role.id &&
                                        removeAssignmentMutation.isPending;

                                    return (
                                        <li
                                            key={role.id}
                                            className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-800"
                                        >
                                            <div>
                                                <p className="font-semibold">{role.name}</p>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {role.description ?? "No description"}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveAssignment(role.id)}
                                                className="text-xs font-semibold text-red-600 hover:underline disabled:text-slate-400"
                                                disabled={isRemoving}
                                            >
                                                {isRemoving ? "Removing..." : "Remove"}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}

const buildUserPayload = (values: UserFormValues): CreateUserInput => {
    const payload: CreateUserInput = {
        name: values.name.trim(),
        email: values.email.trim(),
        isActive: values.isActive,
    };

    const hashed = values.passwordHash.trim();
    if (hashed) {
        payload.passwordHash = hashed;
    }

    return payload;
};

const buildRolePayload = (values: RoleFormValues): CreateRoleInput => {
    const payload: CreateRoleInput = {
        name: values.name.trim(),
    };

    const description = values.description.trim();
    if (description) {
        payload.description = description;
    }

    return payload;
};
