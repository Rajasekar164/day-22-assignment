
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  LayoutDashboard,
  Wallet,
  Plane,
  TrendingUp,
  Users,
  Download,
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";

type Booking = {
  id: number;
  date: string;
  dept: string;
  category: string;
  traveller: string;
  amount: number;
  status: "Paid" | "Pending" | "Cancelled";
};

type Summary = {
  kpis: {
    totalSpend: number;
    totalBookings: number;
    averageBooking: number;
    paidBookings: number;
  };
  monthlyTrend: {
    month: string;
    amount: number;
  }[];
  categorySummary: {
    name: string;
    amount: number;
  }[];
  departmentSummary: {
    name: string;
    value: number;
  }[];
};

type RowsResponse = {
  success: boolean;
  data: Booking[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    showingFrom: number;
    showingTo: number;
  };
};

const categories = ["Flights", "Hotels", "Cabs", "Meals", "Other"];

const departments = [
  "Engineering",
  "HR",
  "Finance",
  "Sales",
  "Marketing",
];

const colors = [
  "#059669",
  "#d97706",
  "#8b5cf6",
  "#0ea5e9",
  "#64748b",
];

const money = (amount: number) =>
  "₹" +
  amount.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  });

export default function Dashboard() {
  const [category, setCategory] = useState("All");
  const [dept, setDept] = useState("All");

  const [from, setFrom] = useState("2026-01-01");
  const [to, setTo] = useState("2026-12-31");

  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<"date" | "amount">("date");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const [summary, setSummary] = useState<Summary | null>(null);
  const [rows, setRows] = useState<Booking[]>([]);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [showingFrom, setShowingFrom] = useState(0);
  const [showingTo, setShowingTo] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [ready, setReady] = useState(false);

  const pageSize = 10;

  // Load filters from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    setCategory(params.get("category") || "All");
    setDept(params.get("dept") || "All");
    setFrom(params.get("from") || "2026-01-01");
    setTo(params.get("to") || "2026-12-31");
    setSearch(params.get("search") || "");
    setPage(Math.max(1, Number(params.get("page")) || 1));

    const savedSort = params.get("sort");

    if (savedSort === "amount") {
      setSort("amount");
    }

    setOrder(params.get("order") === "asc" ? "asc" : "desc");

    setReady(true);
  }, []);

  // Keep URL synchronized
  useEffect(() => {
    if (!ready) return;

    const params = new URLSearchParams();

    if (category !== "All") params.set("category", category);
    if (dept !== "All") params.set("dept", dept);
    if (search) params.set("search", search);

    params.set("from", from);
    params.set("to", to);
    params.set("page", String(page));
    params.set("sort", sort);
    params.set("order", order);

    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${params.toString()}`
    );
  }, [category, dept, from, to, search, page, sort, order, ready]);

  // Fetch dashboard summary from server
  const fetchSummary = useCallback(async () => {
    const params = new URLSearchParams({
      from,
      to,
      category,
      dept,
    });

    const response = await fetch(
      `/api/admin/spend/summary?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error("Failed to load dashboard summary");
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error("Unable to load summary data");
    }

    setSummary(result);
  }, [from, to, category, dept]);

  // Fetch paginated booking records from server
  const fetchRows = useCallback(async () => {
    const params = new URLSearchParams({
      from,
      to,
      category,
      dept,
      search,
      page: String(page),
      pageSize: String(pageSize),
      sort,
      order,
    });

    const response = await fetch(
      `/api/admin/spend/rows?${params.toString()}`
    );

    if (!response.ok) {
      throw new Error("Failed to load booking records");
    }

    const result: RowsResponse = await response.json();

    if (!result.success) {
      throw new Error("Unable to load bookings");
    }

    setRows(result.data);
    setTotal(result.pagination.total);
    setTotalPages(result.pagination.totalPages);
    setShowingFrom(result.pagination.showingFrom);
    setShowingTo(result.pagination.showingTo);

    // Correct page if the result count has changed
    if (page !== result.pagination.page) {
      setPage(result.pagination.page);
    }
  }, [from, to, category, dept, search, page, sort, order]);

  // Load both APIs whenever relevant filters change
  useEffect(() => {
    if (!ready) return;

    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          from,
          to,
          category,
          dept,
          search,
          page: String(page),
          pageSize: String(pageSize),
          sort,
          order,
        });

        const [summaryResponse, rowsResponse] = await Promise.all([
          fetch(
            `/api/admin/spend/summary?${new URLSearchParams({
              from,
              to,
              category,
              dept,
            }).toString()}`
          ),
          fetch(`/api/admin/spend/rows?${params.toString()}`),
        ]);

        if (!summaryResponse.ok || !rowsResponse.ok) {
          throw new Error("Unable to fetch dashboard information");
        }

        const summaryResult = await summaryResponse.json();
        const rowsResult: RowsResponse = await rowsResponse.json();

        if (!summaryResult.success || !rowsResult.success) {
          throw new Error("Dashboard API returned an error");
        }

        if (cancelled) return;

        setSummary(summaryResult);
        setRows(rowsResult.data);
        setTotal(rowsResult.pagination.total);
        setTotalPages(rowsResult.pagination.totalPages);
        setShowingFrom(rowsResult.pagination.showingFrom);
        setShowingTo(rowsResult.pagination.showingTo);

        if (page !== rowsResult.pagination.page) {
          setPage(rowsResult.pagination.page);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [
    ready,
    from,
    to,
    category,
    dept,
    search,
    page,
    sort,
    order,
  ]);

  function updateFilter(fn: () => void) {
    fn();
    setPage(1);
  }

  function resetFilters() {
    setCategory("All");
    setDept("All");
    setFrom("2026-01-01");
    setTo("2026-12-31");
    setSearch("");
    setPage(1);
    setSort("date");
    setOrder("desc");
  }

  // Export currently filtered booking records
  async function exportCSV() {
    try {
      const params = new URLSearchParams({
        from,
        to,
        category,
        dept,
        search,
        page: "1",
        pageSize: "100",
        sort,
        order,
      });

      const allRows: Booking[] = [];

      const firstResponse = await fetch(
        `/api/admin/spend/rows?${params.toString()}`
      );

      if (!firstResponse.ok) {
        throw new Error("Unable to export bookings");
      }

      const firstResult: RowsResponse = await firstResponse.json();

      if (!firstResult.success) {
        throw new Error("Export failed");
      }

      allRows.push(...firstResult.data);

      const pages = firstResult.pagination.totalPages;

      for (let currentPage = 2; currentPage <= pages; currentPage++) {
        params.set("page", String(currentPage));

        const response = await fetch(
          `/api/admin/spend/rows?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch all export records");
        }

        const result: RowsResponse = await response.json();

        allRows.push(...result.data);
      }

      const header = [
        "ID",
        "Date",
        "Traveller",
        "Department",
        "Category",
        "Amount",
        "Status",
      ];

      const lines = allRows.map((booking) =>
        [
          booking.id,
          booking.date,
          booking.traveller,
          booking.dept,
          booking.category,
          booking.amount,
          booking.status,
        ]
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      );

      const blob = new Blob(
        [[header.join(","), ...lines].join("\n")],
        { type: "text/csv;charset=utf-8;" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "grandway-filtered-bookings.csv";
      link.click();

      URL.revokeObjectURL(url);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "CSV export failed"
      );
    }
  }

  const kpis = summary?.kpis;

  const topCategory = useMemo(() => {
    return [...(summary?.categorySummary || [])].sort(
      (a, b) => b.amount - a.amount
    )[0]?.name || "No data";
  }, [summary]);

  const topDepartment = useMemo(() => {
    return [...(summary?.departmentSummary || [])].sort(
      (a, b) => b.value - a.value
    )[0]?.name || "No data";
  }, [summary]);

  function changeSort(field: "date" | "amount") {
    if (sort === field) {
      setOrder((current) =>
        current === "asc" ? "desc" : "asc"
      );
    } else {
      setSort(field);
      setOrder("desc");
    }
    setPage(1);
  }

  return (
    <main className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">G</span>
          Grandway
        </div>

        <p className="side-label">WORKSPACE</p>

        <div className="nav active">
          <LayoutDashboard size={18} />
          Dashboard
        </div>

        <div className="nav">
          <Wallet size={18} />
          Expenses
        </div>

        <div className="nav">
          <Plane size={18} />
          Bookings
        </div>

        <div className="nav">
          <Users size={18} />
          Travellers
        </div>

        <div className="sidebar-bottom">
          <div className="avatar">AD</div>
          <div>
            <b>Administrator</b>
            <small>Finance Manager</small>
          </div>
        </div>
      </aside>

      {/* Main dashboard */}
      <section className="main-content">

        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Workspace / Analytics
            </span>
            <h2>Spend Dashboard</h2>
          </div>

          <div className="admin-tag">
            <span className="online" />
            Admin Panel
          </div>
        </header>

        <div className="welcome">
          <div>
            <h1>Financial Overview</h1>
            <p>
              Track company travel spending and booking performance.
            </p>
          </div>

          <button className="export-btn" onClick={exportCSV}>
            <Download size={16} />
            Export CSV
          </button>
        </div>

        {/* Filters */}
        <div className="filters">
          <div className="filter-heading">
            <Filter size={17} />
            Filters
          </div>

          <label>
            From
            <input
              type="date"
              value={from}
              onChange={(e) =>
                updateFilter(() => setFrom(e.target.value))
              }
            />
          </label>

          <label>
            To
            <input
              type="date"
              value={to}
              onChange={(e) =>
                updateFilter(() => setTo(e.target.value))
              }
            />
          </label>

          <label>
            Category
            <select
              value={category}
              onChange={(e) =>
                updateFilter(() => setCategory(e.target.value))
              }
            >
              <option>All</option>
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Department
            <select
              value={dept}
              onChange={(e) =>
                updateFilter(() => setDept(e.target.value))
              }
            >
              <option>All</option>
              {departments.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <button className="reset-btn" onClick={resetFilters}>
            <RefreshCw size={15} />
            Reset
          </button>
        </div>

        {/* Error state */}
        {error && (
          <div
            style={{
              padding: 15,
              marginBottom: 15,
              borderRadius: 8,
              background: "#feecec",
              color: "#b42318",
            }}
          >
            {error}
            <button
              onClick={() => window.location.reload()}
              style={{
                marginLeft: 12,
                cursor: "pointer",
                border: 0,
                padding: 6,
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="panel" style={{ marginBottom: 15 }}>
            Loading dashboard data from server...
          </div>
        )}

        {/* KPI cards */}
        <div className="kpi-grid">

          <div className="kpi">
            <div className="kpi-top">
              <span>Total Spend</span>
              <Wallet />
            </div>
            <h2>{money(kpis?.totalSpend || 0)}</h2>
            <small className="positive">
              <ArrowUpRight size={14} />
              Server calculated spending
            </small>
          </div>

          <div className="kpi">
            <div className="kpi-top">
              <span>Total Bookings</span>
              <Plane />
            </div>
            <h2>{kpis?.totalBookings ?? 0}</h2>
            <small>Matching booking records</small>
          </div>

          <div className="kpi">
            <div className="kpi-top">
              <span>Average Booking</span>
              <TrendingUp />
            </div>
            <h2>{money(kpis?.averageBooking || 0)}</h2>
            <small>Average spending per booking</small>
          </div>

          <div className="kpi">
            <div className="kpi-top">
              <span>Paid Bookings</span>
              <Users />
            </div>
            <h2>{kpis?.paidBookings ?? 0}</h2>
            <small>
              {kpis?.totalBookings
                ? Math.round(
                    (kpis.paidBookings / kpis.totalBookings) * 100
                  )
                : 0}
              % of bookings
            </small>
          </div>

        </div>

        {/* Charts */}
        <div className="charts-grid">

          {/* Monthly spending */}
          <div className="panel trend-panel">
            <div className="panel-heading">
              <div>
                <h3>Monthly Spending</h3>
                <p>Travel expenses throughout the year</p>
              </div>
              <span className="chart-badge">2026</span>
            </div>

            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={summary?.monthlyTrend || []}
                  margin={{
                    top: 15,
                    right: 15,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#edf0f2"
                  />

                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    tickFormatter={(v) =>
                      `₹${Math.round(v / 1000)}k`
                    }
                    tickLine={false}
                    axisLine={false}
                    width={55}
                    domain={[0, "auto"]}
                  />

                  <Tooltip
                    formatter={(value) => money(Number(value))}
                  />

                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#059669"
                    strokeWidth={3}
                    dot={{ r: 3, fill: "#059669" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category bar chart */}
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>Spend by Category</h3>
                <p>Expense distribution</p>
              </div>
            </div>

            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary?.categorySummary || []}
                  margin={{
                    top: 15,
                    right: 10,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#edf0f2"
                  />

                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    tickFormatter={(v) =>
                      `${Math.round(v / 1000)}k`
                    }
                    tickLine={false}
                    axisLine={false}
                    width={40}
                    domain={[0, "auto"]}
                  />

                  <Tooltip
                    formatter={(value) => money(Number(value))}
                  />

                  <Bar
                    dataKey="amount"
                    fill="#059669"
                    radius={[5, 5, 0, 0]}
                    onClick={(data: unknown) => {
                      if (
                        typeof data === "object" &&
                        data !== null &&
                        "name" in data &&
                        typeof data.name === "string"
                      ) {
                        updateFilter(() =>
                          setCategory(data.name as string)
                        );
                      }
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Department donut chart */}
          <div className="panel department-panel">
            <div className="panel-heading">
              <div>
                <h3>Department Spending</h3>
                <p>Spending share by department</p>
              </div>
            </div>

            <div className="donut-layout">
              <div className="donut">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={summary?.departmentSummary || []}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {(summary?.departmentSummary || []).map(
                        (item, index) => (
                          <Cell
                            key={item.name}
                            fill={colors[index % colors.length]}
                          />
                        )
                      )}
                    </Pie>

                    <Tooltip
                      formatter={(value) => money(Number(value))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="legend">
                {(summary?.departmentSummary || []).map(
                  (item, index) => (
                    <div key={item.name}>
                      <span>
                        <i
                          style={{
                            background: colors[index % colors.length],
                          }}
                        />
                        {item.name}
                      </span>
                      <b>{money(item.value)}</b>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Insights */}
          <div className="panel insight-panel">
            <h3>Dashboard Insights</h3>

            <div className="insight">
              <span className="insight-icon">
                <Plane />
              </span>
              <div>
                <b>Top spending category</b>
                <p>{topCategory}</p>
              </div>
            </div>

            <div className="insight">
              <span className="insight-icon">
                <Wallet />
              </span>
              <div>
                <b>Highest department spend</b>
                <p>{topDepartment}</p>
              </div>
            </div>

            <div className="insight">
              <span className="insight-icon">
                <TrendingUp />
              </span>
              <div>
                <b>Paid transactions</b>
                <p>{kpis?.paidBookings ?? 0} successful bookings</p>
              </div>
            </div>
          </div>

        </div>

        {/* Booking table */}
        <div className="panel table-panel">

          <div className="table-header">
            <div>
              <h3>Booking Transactions</h3>
              <p>
                View and manage individual travel expenses
              </p>
            </div>

            <div className="search-box">
              <Search size={16} />
              <input
                placeholder="Search traveller or ID..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>

                  <th onClick={() => changeSort("date")}>
                    Date {sort === "date" ? (order === "asc" ? "↑" : "↓") : "↕"}
                  </th>

                  <th>Traveller</th>
                  <th>Department</th>
                  <th>Category</th>

                  <th onClick={() => changeSort("amount")}>
                    Amount {sort === "amount" ? (order === "asc" ? "↑" : "↓") : "↕"}
                  </th>

                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((booking) => (
                  <tr key={booking.id}>
                    <td>#{booking.id}</td>
                    <td>{booking.date}</td>
                    <td>
                      <b>{booking.traveller}</b>
                    </td>
                    <td>{booking.dept}</td>
                    <td>{booking.category}</td>
                    <td className="amount">
                      {money(booking.amount)}
                    </td>
                    <td>
                      <span
                        className={`status ${booking.status.toLowerCase()}`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {!loading && rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty">
                      No bookings match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Server pagination */}
          <div className="pagination">
            <span>
              Showing {showingFrom} to {showingTo} of {total}
            </span>

            <div>
              <button
                disabled={page <= 1 || loading}
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
              >
                <ChevronLeft size={16} />
              </button>

              <b>
                {page} / {totalPages}
              </b>

              <button
                disabled={page >= totalPages || loading}
                onClick={() =>
                  setPage((current) =>
                    Math.min(totalPages, current + 1)
                  )
                }
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

        </div>

        <footer>
          Grandway Admin Dashboard · Financial Analytics · 2026
        </footer>

      </section>
    </main>
  );
}
