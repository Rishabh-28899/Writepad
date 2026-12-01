
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../Services/apiClient";
import "./Admin.css";

const ADMIN_API = "https://localhost:7067/api/Admin";

const initialStats = {
    totalUsers: 0,
    totalAdmins: 0,
    regularUsers: 0,
    totalNotes: 0
};

async function getAdminData(endpoint, signal) {
    const response = await apiRequest(`${ADMIN_API}/${endpoint}`, {
        method: "GET",
        signal
    });

    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            result?.message ||
            result?.title ||
            `Request failed with status ${response.status}`
        );
    }

    if (result?.success === false) {
        throw new Error(result.message || "Unable to retrieve Admin data.");
    }

    return result && Object.hasOwn(result, "data")
        ? result.data
        : result;
}

function Admin() {
    const [activePage, setActivePage] = useState("dashboard");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [stats, setStats] = useState(initialStats);
    const [notes, setNotes] = useState([]);
    const [users, setUsers] = useState([]);

    const [pageNumber, setPageNumber] = useState(1);
    const pageSize = 10;
    const [totalUsers, setTotalUsers] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [usersLoading, setUsersLoading] = useState(true);
    const [usersError, setUsersError] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const [userSearch, setUserSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("All");

    const [noteSearch, setNoteSearch] = useState("");
    const [noteStatus, setNoteStatus] = useState("All");

    // Dashboard data
    useEffect(() => {
        const controller = new AbortController();

        const fetchAdminData = async () => {
            try {
                setError("");

                if (!localStorage.getItem("accessToken")) {
                    throw new Error("Access token not found. Please log in again.");
                }

                const [dashboardData, notesData] = await Promise.all([
                    getAdminData("dashboard", controller.signal),
                    getAdminData("notes", controller.signal)
                ]);

                if (controller.signal.aborted) return;

                const receivedNotes = Array.isArray(notesData)
                    ? notesData
                    : [];

                setStats({
                    totalUsers:
                        dashboardData?.totalUsers ??
                        dashboardData?.TotalUsers ?? 0,

                    totalAdmins:
                        dashboardData?.totalAdmins ??
                        dashboardData?.TotalAdmins ?? 0,

                    regularUsers:
                        dashboardData?.regularUsers ??
                        dashboardData?.RegularUsers ?? 0,

                    totalNotes:
                        dashboardData?.totalNotes ??
                        dashboardData?.TotalNotes ??
                        receivedNotes.length
                });

                setNotes(receivedNotes);
            } catch (err) {
                if (!controller.signal.aborted && err.name !== "AbortError") {
                    console.error("Admin dashboard error:", err);
                    setError(err.message || "Unable to load Admin dashboard.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchAdminData();

        return () => controller.abort();
    }, [refreshKey]);

    // Paginated users
    useEffect(() => {
        const controller = new AbortController();

        const fetchUsers = async () => {
            try {
                setUsersLoading(true);
                setUsersError("");

                const usersData = await getAdminData(
                    `users/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                const items =
                    usersData?.items ??
                    usersData?.Items ??
                    [];

                setUsers(Array.isArray(items) ? items : []);

                setTotalUsers(
                    usersData?.totalCount ??
                    usersData?.TotalCount ?? 0
                );

                setTotalPages(
                    usersData?.totalPages ??
                    usersData?.TotalPages ?? 0
                );
            } catch (err) {
                if (!controller.signal.aborted && err.name !== "AbortError") {
                    console.error("Users pagination error:", err);
                    setUsersError(err.message || "Unable to load users.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setUsersLoading(false);
                }
            }
        };

        fetchUsers();

        return () => controller.abort();
    }, [pageNumber, refreshKey]);

    // Search and filter the currently loaded user page
    const filteredUsers = useMemo(() => {
        const search = userSearch.trim().toLowerCase();

        return users.filter(user => {
            const username = user.username ?? user.Username ?? "";
            const email = user.email ?? user.Email ?? "";
            const role = user.role ?? user.Role ?? "";

            const matchesSearch =
                username.toLowerCase().includes(search) ||
                email.toLowerCase().includes(search);

            const matchesRole =
                roleFilter === "All" || role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, userSearch, roleFilter]);

    // Search and filter notes
    const filteredNotes = useMemo(() => {
        const search = noteSearch.trim().toLowerCase();

        return notes.filter(note => {
            const title = note.title ?? note.Title ?? "";
            const topic = note.topic ?? note.Topic ?? "";
            const username = note.username ?? note.Username ?? "";

            const isDeleted =
                note.isDeleted ?? note.IsDeleted ?? false;

            const matchesSearch =
                title.toLowerCase().includes(search) ||
                topic.toLowerCase().includes(search) ||
                username.toLowerCase().includes(search);

            const matchesStatus =
                noteStatus === "All" ||
                (noteStatus === "Active" && !isDeleted) ||
                (noteStatus === "Deleted" && isDeleted);

            return matchesSearch && matchesStatus;
        });
    }, [notes, noteSearch, noteStatus]);

    const activeNotes = notes.filter(
        note => !(note.isDeleted ?? note.IsDeleted ?? false)
    ).length;

    const deletedNotes = notes.filter(
        note => note.isDeleted ?? note.IsDeleted ?? false
    ).length;

    const handleRefresh = () => {
        setLoading(true);
        setError("");
        setRefreshKey(current => current + 1);
    };

    const changePage = page => {
        setActivePage(page);
        setSidebarOpen(false);
    };

    const pageTitles = {
        dashboard: "Dashboard",
        users: "User Management",
        notes: "Notes Management"
    };

    return (
        <div className="wp-admin">

            <aside className={`wp-admin-sidebar ${sidebarOpen ? "open" : ""}`}>
                <div className="wp-admin-brand">
                    <div className="wp-admin-brand-icon">W</div>
                    <div>
                        <h2>WritePad</h2>
                        <span>Admin Console</span>
                    </div>
                </div>

                <p className="wp-admin-menu-heading">MAIN MENU</p>

                <nav className="wp-admin-menu">
                    <button
                        className={activePage === "dashboard" ? "selected" : ""}
                        onClick={() => changePage("dashboard")}
                    >
                        <span>▦</span> Dashboard
                    </button>

                    <button
                        className={activePage === "users" ? "selected" : ""}
                        onClick={() => changePage("users")}
                    >
                        <span>♙</span> Manage Users
                    </button>

                    <button
                        className={activePage === "notes" ? "selected" : ""}
                        onClick={() => changePage("notes")}
                    >
                        <span>▤</span> Manage Notes
                    </button>

                    <Link
                        to="/admin/add-user"
                        className="wp-admin-add-link"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <span>＋</span> Add User / Admin
                    </Link>
                </nav>

                <div className="wp-admin-sidebar-footer">
                    <Link to="/notes">← Back to My Notes</Link>
                    <span>WritePad Administration</span>
                </div>
            </aside>

            <main className="wp-admin-main">
                <header className="wp-admin-header">
                    <div className="wp-admin-header-left">
                        <button
                            className="wp-admin-menu-toggle"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            aria-label="Toggle sidebar"
                        >
                            ☰
                        </button>

                        <div>
                            <h1>{pageTitles[activePage]}</h1>
                            <p>Welcome to your WritePad administration panel.</p>
                        </div>
                    </div>

                    <div className="wp-admin-header-right">
                        <span className="wp-admin-role">ADMIN</span>

                        <button
                            className="wp-admin-refresh"
                            onClick={handleRefresh}
                            disabled={loading}
                        >
                            ↻ Refresh
                        </button>
                    </div>
                </header>

                <section className="wp-admin-content">
                    {loading && (
                        <div className="wp-admin-message">
                            <span className="wp-admin-spinner" />
                            Loading dashboard data...
                        </div>
                    )}

                    {error && !loading && (
                        <div className="wp-admin-error">
                            <strong>Unable to load Admin data</strong>
                            <p>{error}</p>
                            <button onClick={handleRefresh}>Try Again</button>
                            <small>
                                Check that you are logged in with an Admin account.
                            </small>
                        </div>
                    )}

                    {!loading && !error && (
                        <>
                            {activePage === "dashboard" && (
                                <>
                                    <div className="wp-admin-section-title">
                                        <div>
                                            <h2>Overview</h2>
                                            <p>Summary of your WritePad application.</p>
                                        </div>
                                    </div>

                                    <div className="wp-admin-cards">
                                        <StatCard
                                            title="Total Users"
                                            value={stats.totalUsers}
                                            icon="♙"
                                            color="blue"
                                        />
                                        <StatCard
                                            title="Administrators"
                                            value={stats.totalAdmins}
                                            icon="♛"
                                            color="orange"
                                        />
                                        <StatCard
                                            title="Regular Users"
                                            value={stats.regularUsers}
                                            icon="♧"
                                            color="green"
                                        />
                                        <StatCard
                                            title="Total Notes"
                                            value={stats.totalNotes}
                                            icon="▤"
                                            color="purple"
                                        />
                                        <StatCard
                                            title="Active Notes"
                                            value={activeNotes}
                                            icon="✓"
                                            color="green"
                                        />
                                        <StatCard
                                            title="Deleted Notes"
                                            value={deletedNotes}
                                            icon="⌫"
                                            color="red"
                                        />
                                    </div>

                                    <div className="wp-admin-dashboard-grid">
                                        <div className="wp-admin-panel">
                                            <h3>User Summary</h3>
                                            <RoleBar
                                                title="Administrators"
                                                value={stats.totalAdmins}
                                                total={stats.totalUsers}
                                                color="orange"
                                            />
                                            <RoleBar
                                                title="Regular Users"
                                                value={stats.regularUsers}
                                                total={stats.totalUsers}
                                                color="green"
                                            />
                                        </div>

                                        <div className="wp-admin-panel">
                                            <h3>Quick Actions</h3>
                                            <button
                                                className="wp-admin-action"
                                                onClick={() => changePage("users")}
                                            >
                                                View All Users →
                                            </button>
                                            <button
                                                className="wp-admin-action"
                                                onClick={() => changePage("notes")}
                                            >
                                                View All Notes →
                                            </button>
                                            <Link
                                                className="wp-admin-action primary"
                                                to="/admin/add-user"
                                            >
                                                + Create User / Admin
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="wp-admin-panel wp-admin-recent">
                                        <div className="wp-admin-panel-heading">
                                            <div>
                                                <h3>Registered Users</h3>
                                                <p>{totalUsers} users in total</p>
                                            </div>
                                            <button
                                                className="wp-admin-text-button"
                                                onClick={() => changePage("users")}
                                            >
                                                Manage Users →
                                            </button>
                                        </div>

                                        {usersError ? (
                                            <ErrorMessage message={usersError} />
                                        ) : usersLoading ? (
                                            <LoadingMessage text="Loading users..." />
                                        ) : (
                                            <UsersTable
                                                users={users}
                                                scrollable
                                            />
                                        )}

                                        <UsersPagination
                                            pageNumber={pageNumber}
                                            totalPages={totalPages}
                                            onPageChange={setPageNumber}
                                            disabled={usersLoading}
                                        />
                                    </div>
                                </>
                            )}

                            {activePage === "users" && (
                                <div className="wp-admin-panel">
                                    <div className="wp-admin-panel-heading">
                                        <div>
                                            <h3>User Management</h3>
                                            <p>{totalUsers} registered users</p>
                                        </div>
                                        <Link
                                            to="/admin/add-user"
                                            className="wp-admin-create-button"
                                        >
                                            + Add User / Admin
                                        </Link>
                                    </div>

                                    <div className="wp-admin-filters">
                                        <input
                                            type="search"
                                            placeholder="Search current page by username or email..."
                                            value={userSearch}
                                            onChange={e => setUserSearch(e.target.value)}
                                        />

                                        <select
                                            value={roleFilter}
                                            onChange={e => setRoleFilter(e.target.value)}
                                        >
                                            <option value="All">All Roles</option>
                                            <option value="Admin">Admin</option>
                                            <option value="User">User</option>
                                        </select>
                                    </div>

                                    {usersError ? (
                                        <ErrorMessage message={usersError} />
                                    ) : usersLoading ? (
                                        <LoadingMessage text="Loading users..." />
                                    ) : (
                                        <UsersTable users={filteredUsers} />
                                    )}

                                    <UsersPagination
                                        pageNumber={pageNumber}
                                        totalPages={totalPages}
                                        onPageChange={setPageNumber}
                                        disabled={usersLoading}
                                    />
                                </div>
                            )}

                            {activePage === "notes" && (
                                <div className="wp-admin-panel">
                                    <div className="wp-admin-panel-heading">
                                        <div>
                                            <h3>Notes Management</h3>
                                            <p>{notes.length} notes returned by the Admin API</p>
                                        </div>
                                    </div>

                                    <div className="wp-admin-note-summary">
                                        <span>Active: <strong>{activeNotes}</strong></span>
                                        <span>Deleted: <strong>{deletedNotes}</strong></span>
                                    </div>

                                    <div className="wp-admin-filters">
                                        <input
                                            type="search"
                                            placeholder="Search title, topic or username..."
                                            value={noteSearch}
                                            onChange={e => setNoteSearch(e.target.value)}
                                        />

                                        <select
                                            value={noteStatus}
                                            onChange={e => setNoteStatus(e.target.value)}
                                        >
                                            <option value="All">All Notes</option>
                                            <option value="Active">Active Notes</option>
                                            <option value="Deleted">Deleted Notes</option>
                                        </select>
                                    </div>

                                    <NotesTable notes={filteredNotes} />
                                </div>
                            )}
                        </>
                    )}
                </section>
            </main>
        </div>
    );
}

function StatCard({ title, value, icon, color }) {
    return (
        <div className={`wp-admin-stat-card ${color}`}>
            <div>
                <p>{title}</p>
                <h2>{Number(value).toLocaleString()}</h2>
            </div>
            <span className="wp-admin-stat-icon">{icon}</span>
        </div>
    );
}

function RoleBar({ title, value, total, color }) {
    const percentage = total > 0
        ? Math.min(Math.round((value / total) * 100), 100)
        : 0;

    return (
        <div className="wp-admin-role-bar">
            <div>
                <span>{title}</span>
                <strong>{value} ({percentage}%)</strong>
            </div>
            <div className="wp-admin-progress">
                <div className={color} style={{ width: `${percentage}%` }} />
            </div>
        </div>
    );
}

function UsersTable({ users, scrollable = false }) {
    if (!users.length) {
        return <p className="wp-admin-empty">No users match your search.</p>;
    }

    return (
        <div className={`wp-admin-table-wrapper ${scrollable ? "wp-admin-users-scroll" : ""}`}>
            <table className="wp-admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => {
                        const id = user.id ?? user.Id;
                        const username = user.username ?? user.Username ?? "-";
                        const email = user.email ?? user.Email ?? "-";
                        const role = user.role ?? user.Role ?? "User";

                        return (
                            <tr key={id}>
                                <td>{id}</td>
                                <td>{username}</td>
                                <td>{email}</td>
                                <td>
                                    <span className={`wp-admin-role-badge ${role === "Admin" ? "admin" : "user"}`}>
                                        {role}
                                    </span>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function UsersPagination({ pageNumber, totalPages, onPageChange, disabled }) {
    const displayTotalPages = Math.max(totalPages, 1);

    return (
        <div className="wp-admin-pagination">
            <button
                onClick={() => onPageChange(pageNumber - 1)}
                disabled={disabled || pageNumber <= 1}
            >
                ← Previous
            </button>

            <span>Page {pageNumber} of {displayTotalPages}</span>

            <button
                onClick={() => onPageChange(pageNumber + 1)}
                disabled={disabled || pageNumber >= totalPages}
            >
                Next →
            </button>
        </div>
    );
}

function NotesTable({ notes }) {
    if (!notes.length) {
        return <p className="wp-admin-empty">No notes match your search.</p>;
    }

    return (
        <div className="wp-admin-table-wrapper">
            <table className="wp-admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Topic</th>
                        <th>Created By</th>
                        <th>Created Date</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {notes.map(note => {
                        const id = note.noteId ?? note.NoteId ?? note.id ?? note.Id;
                        const title = note.title ?? note.Title ?? "-";
                        const topic = note.topic ?? note.Topic ?? "-";
                        const username = note.username ?? note.Username ?? "-";
                        const createdAt = note.createdAt ?? note.CreatedAt;
                        const isDeleted = note.isDeleted ?? note.IsDeleted ?? false;

                        return (
                            <tr key={id}>
                                <td>{id}</td>
                                <td>{title}</td>
                                <td>{topic}</td>
                                <td>{username}</td>
                                <td>
                                    {createdAt && !Number.isNaN(new Date(createdAt).getTime())
                                        ? new Date(createdAt).toLocaleDateString()
                                        : "-"}
                                </td>
                                <td>
                                    <span className={`wp-admin-status-badge ${isDeleted ? "deleted" : "active"}`}>
                                        {isDeleted ? "Deleted" : "Active"}
                                    </span>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

function LoadingMessage({ text }) {
    return <p className="wp-admin-empty">{text}</p>;
}

function ErrorMessage({ message }) {
    return <p className="wp-admin-inline-error">{message}</p>;
}

export default Admin;


