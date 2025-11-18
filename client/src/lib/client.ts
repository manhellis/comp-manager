import { treaty } from "@elysiajs/eden";

import type { App } from "../../../server/src/index.ts";

export const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";


export const client = treaty<App>(API_BASE_URL);
export type ApiClient = typeof client;

export const queryHealth = async () => {
    const { data, error } = await client.health.get();

    if (error) {
        throw new Error(
            `Health check failed: ${error.value?.message ?? error.status}`
        );
    }

    return data;
};

export const getUsers = async () => {
    const { data, error } = await client.api.users.get();

    if(error){
        throw new Error(
            "Error"
        );

    }
    return data;
}
