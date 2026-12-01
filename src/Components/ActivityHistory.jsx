
import { useEffect, useState } from "react";
import { getMyAuditLogs } from "../Services/auditLogService.js";

function ActivityHistory() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getMyAuditLogs();
                setActivities(data);
            } catch (err) {
                setError(
                    err.message || "Unable to load activity history."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchActivities();
    }, []);

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    if (loading) {
        return <p>Loading activity history...</p>;
    }

    if (error) {
        return (
            <div className="alert alert-danger">
                {error}
            </div>
        );
    }

    return (
        <div className="container mt-4">
            <h2 className="mb-4">Activity History</h2>

            {activities.length === 0 ? (
                <p>No activity history found.</p>
            ) : (
                <div className="table-responsive">
                    <table className="table table-striped table-bordered">
                        <thead>
                            <tr>
                                <th>Action</th>
                                <th>Description</th>
                                <th>Date & Time</th>
                            </tr>
                        </thead>

                        <tbody>
                            {activities.map((activity) => (
                                <tr key={activity.id}>
                                    <td>{activity.action}</td>
                                    <td>{activity.description}</td>
                                    <td>
                                        {formatDate(activity.createdAt)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default ActivityHistory;

