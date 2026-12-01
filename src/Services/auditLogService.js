import { apiRequest } from "./apiClient.js";

const HOST = "https://localhost:7067";

// Get audit logs for the currently logged-in user
export const getMyAuditLogs = async () => {
    const response = await apiRequest(
        `${HOST}/api/Notes/audit-logs`,
        {
            method: "GET"
        }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || "Failed to retrieve activity history."
        );
    }

    return result.data ?? [];
};

