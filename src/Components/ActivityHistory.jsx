
import { useEffect, useState } from "react";
import { getMyAuditLogs } from "../Services/auditLogService.js";

function ActivityHistory() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getMyAuditLogs();
                setActivities(data);
            } catch (err) {
                setError(err.message || "Unable to load activity history.");
            } finally {
                setLoading(false);
            }
        };

        fetchActivities();
    }, []);

    const filteredActivities = activities.filter((activity) => {
        const search = searchTerm.trim().toLowerCase();

        return (
            (activity.action || "").toLowerCase().includes(search) ||
            (activity.description || "").toLowerCase().includes(search) ||
            String(activity.id || "").includes(search)
        );
    });

    const formatDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    if (loading) {
        return <div className="container mt-4">Loading activity history...</div>;
    }

    if (error) {
        return (
            <div className="container mt-4">
                <div className="alert alert-danger">{error}</div>
            </div>
        );
    }

    return (
        <div className="container mt-4">
            <h2 className="mb-4">Activity History</h2>

            {/* ONE SEARCH AND WRITING FIELD */}
            <div className="input-group mb-3">
                <span className="input-group-text">
                    <i className="bi bi-search"></i>
                </span>

                <input
                    type="search"
                    className="form-control"
                    placeholder="Search activity... Start typing action, description or ID"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                {searchTerm && (
                    <button
                        className="btn btn-outline-secondary"
                        type="button"
                        onClick={() => setSearchTerm("")}
                    >
                        Clear
                    </button>
                )}
            </div>

            <p className="text-muted">
                Showing {filteredActivities.length} of {activities.length} activities.
            </p>

            {filteredActivities.length === 0 ? (
                <div className="alert alert-info">
                    No matching activity found.
                </div>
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
                            {filteredActivities.map((activity) => (
                                <tr key={activity.id}>
                                    <td>{activity.action}</td>
                                    <td>{activity.description}</td>
                                    <td>{formatDate(activity.createdAt)}</td>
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




