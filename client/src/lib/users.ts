import { queryOptions } from "@tanstack/react-query";

import { client } from "./client";

export type UserRecord = {
    id: string;
    email: string;
    name: string;
    passwordHash: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};

export type UserEditableFields = Pick<
    UserRecord,
    "email" | "name" | "passwordHash" | "isActive"
>;

export type CreateUserInput = {
    name: string;
    email: string;
    isActive?: boolean;
    passwordHash?: string;
};

export type UpdateUserInput = {
    id: string;
    data: Partial<UserEditableFields>;
};

type DeleteUserResult = { deleted: number };

export type RoleRecord = {
    id: string;
    name: string;
    description: string | null;
};

export type CreateRoleInput = {
    name: string;
    description?: string;
};

export type UpdateRoleInput = {
    id: string;
    data: Partial<Omit<RoleRecord, "id">>;
};

export type RoleAssignmentRecord = {
    userId: string;
    roleId: string;
};

export type RoleAssignmentInput = {
    userId: string;
    roleId: string;
};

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

export const fetchUsers = async (): Promise<UserRecord[]> => {
    const { data, error } = await client.api.users.get();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data ?? [];
};

export const createUser = async (
    input: CreateUserInput
): Promise<UserRecord> => {
    const payload = removeUndefined(input);
    const { data, error } = await client.api.users.post(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const updateUser = async ({
    id,
    data,
}: UpdateUserInput): Promise<UserRecord> => {
    const payload = removeUndefined(data);
    const { data: updated, error } = await client.api.users({ id }).patch(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    if (!updated) {
        throw new Error("User not found");
    }

    return updated;
};

export const deleteUser = async (id: string): Promise<DeleteUserResult> => {
    const { data, error } = await client.api.users({ id }).delete();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const usersKeys = {
    all: ["users"] as const,
    detail: (id: string) => ["users", id] as const,
};

export const usersQueryOptions = () =>
    queryOptions({
        queryKey: usersKeys.all,
        queryFn: fetchUsers,
        staleTime: 1000 * 30,
    });

export const fetchRoles = async (): Promise<RoleRecord[]> => {
    const { data, error } = await client.api.users.roles.get();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data ?? [];
};

export const createRole = async (input: CreateRoleInput): Promise<RoleRecord> => {
    const payload = removeUndefined(input);
    const { data, error } = await client.api.users.roles.post(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const updateRole = async ({
    id,
    data,
}: UpdateRoleInput): Promise<RoleRecord> => {
    const payload = removeUndefined(data);
    const { data: updated, error } = await client.api.users.roles({ id }).patch(payload);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    if (!updated) {
        throw new Error("Role not found");
    }

    return updated;
};

export const deleteRole = async (id: string) => {
    const { data, error } = await client.api.users.roles({ id }).delete();

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const rolesKeys = {
    all: ["roles"] as const,
    detail: (id: string) => ["roles", id] as const,
};

export const rolesQueryOptions = () =>
    queryOptions({
        queryKey: rolesKeys.all,
        queryFn: fetchRoles,
        staleTime: 1000 * 60,
    });

export const fetchRoleAssignments = async (
    filters?: Partial<RoleAssignmentInput>
): Promise<RoleAssignmentRecord[]> => {
    const query = filters ? removeUndefined(filters) : undefined;
    const hasQuery = query && Object.keys(query).length > 0;
    const args = hasQuery ? { query } : undefined;
    const { data, error } =
        await client.api.users["role-assignments"].get(args);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data ?? [];
};

export const assignRole = async (input: RoleAssignmentInput) => {
    const { data, error } = await client.api.users["role-assignments"].post(input);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const removeRoleAssignment = async (input: RoleAssignmentInput) => {
    const { data, error } = await client.api.users["role-assignments"].delete(input);

    if (error) {
        throw new Error(parseEdenError(error));
    }

    return data;
};

export const roleAssignmentsKeys = {
    all: ["role-assignments"] as const,
    byUser: (userId: string) => ["role-assignments", userId] as const,
};

export const roleAssignmentsQueryOptions = () =>
    queryOptions({
        queryKey: roleAssignmentsKeys.all,
        queryFn: () => fetchRoleAssignments(),
        staleTime: 1000 * 15,
    });
