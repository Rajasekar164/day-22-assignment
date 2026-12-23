
"use client";

import AdminLogoutButton from "@/components/admin-logout-button";
import { useEffect, useMemo, useState } from "react";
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
  monthlyTrend: { month: string; amount: number }[];
  categorySummary: { name: string; amount: number }[];
  departmentSummary: { name: string; value: number }[];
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

function getDepartmentChartData(
  departments: { name: string; value: number }[]
) {
  const sorted = [...departments].sort(
    (a, b) => b.value - a.value
  );

  if (sorted.length <= 5) return sorted;

  const visible = sorted.slice(0, 4);
  const remaining = sorted.slice(4);

  const otherValue = remaining.reduce(
    (total, item) => total + item.value,
    0
  );

  return [
    ...visible,
    {
      name: "Other",
      value: otherValue,
    },
  ];
}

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    setCategory(params.get("category") || "All");
    setDept(params.get("dept") || "All");
    setFrom(params.get("from") || "2026-01-01");
    setTo(params.get("to") || "2026-12-31");
    setSearch(params.get("search") || "");
    setPage(Math.max(1, Number(params.get("page")) || 1));

    if (params.get("sort") === "amount") {
      setSort("amount");
    }

    setOrder(params.get("order") === "asc" ? "asc" : "desc");
    setReady(true);
  }, []);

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

        const summaryParams = new URLSearchParams({
          from,
          to,
          category,
          dept,
        });

        const [summaryResponse, rowsResponse] = await Promise.all([
          fetch(`/api/admin/spend/summary?${summaryParams}`),
          fetch(`/api/admin/spend/rows?${params}`),
        ]);

        if (
          summaryResponse.status === 403 ||
          rowsResponse.status === 403
        ) {
          window.location.replace("/admin/login");
          return;
        }

        if (!summaryResponse.ok || !rowsResponse.ok) {
          throw new Error("Unable to fetch dashboard information");
        }

        const summaryResult: Summary & { success: boolean } =
          await summaryResponse.json();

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
        if (!cancelled) setLoading(false);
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
        `/api/admin/spend/rows?${params}`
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
          `/api/admin/spend/rows?${params}`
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

  const departmentChartData = useMemo(
    () => getDepartmentChartData(summary?.departmentSummary || []),
    [summary]
  );

  function changeSort(field: "date" | "amount") {
    if (sort === field) {
      setOrder((current) => current === "asc" ? "desc" : "asc");
    } else {
      setSort(field);
      setOrder("desc");
    }

    setPage(1);
  }

  const monthlySummary = (summary?.monthlyTrend || [])
    .map((item) => `${item.month}: ${money(item.amount)}`)
    .join(". ");

  const categorySummary = (summary?.categorySummary || [])
    .map((item) => `${item.name}: ${money(item.amount)}`)
    .join(". ");

  const departmentSummary = departmentChartData
    .map((item) => `${item.name}: ${money(item.value)}`)
    .join(". ");

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">G</span>
          Grandway
        </div>

        <p className="side-label">WORKSPACE</p>

        <div className="nav active" aria-current="page">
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

      <section className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Analytics</span>
            <h2>Spend Dashboard</h2>
          </div>

          <AdminLogoutButton />
        </header>

        <div className="welcome">
          <div>
            <h1>Financial Overview</h1>
            <p>
              Track company travel spending and booking performance.
            </p>
          </div>

          <button
            className="export-btn"
            onClick={exportCSV}
            type="button"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        <div className="filters" aria-label="Dashboard filters">
          <div className="filter-heading">
            <Filter size={17} />
            Filters
          </div>

          <label>
            From
            <input
              type="date"
              value={from}
              aria-label="Start date"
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
              aria-label="End date"
              onChange={(e) =>
                updateFilter(() => setTo(e.target.value))
              }
            />
          </label>

          <label>
            Category
            <select
              value={category}
              aria-label="Filter by category"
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
              aria-label="Filter by department"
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

          <button
            className="reset-btn"
            onClick={resetFilters}
            type="button"
          >
            <RefreshCw size={15} />
            Reset
          </button>
        </div>

        {error && (
          <div
            role="alert"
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
              type="button"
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

        {loading && (
          <div
            className="panel"
            style={{ marginBottom: 15 }}
            role="status"
            aria-live="polite"
          >
            Loading dashboard data from server...
          </div>
        )}

        <div className="kpi-grid">
          <div className="kpi">
            <div className="kpi-top">
              <span>Total Spend</span>
              <Wallet aria-hidden="true" />
            </div>
            <h2>{money(kpis?.totalSpend || 0)}</h2>
            <small className="positive">
              <ArrowUpRight size={14} aria-hidden="true" />
              Server calculated spending
            </small>
          </div>

          <div className="kpi">
            <div className="kpi-top">
              <span>Total Bookings</span>
              <Plane aria-hidden="true" />
            </div>
            <h2>{kpis?.totalBookings ?? 0}</h2>
            <small>Matching booking records</small>
          </div>

          <div className="kpi">
            <div className="kpi-top">
              <span>Average Booking</span>
              <TrendingUp aria-hidden="true" />
            </div>
            <h2>{money(kpis?.averageBooking || 0)}</h2>
            <small>Average spending per booking</small>
          </div>

          <div className="kpi">
            <div className="kpi-top">
              <span>Paid Bookings</span>
              <Users aria-hidden="true" />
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

        <div className="charts-grid">
          <div className="panel trend-panel">
            <div className="panel-heading">
              <div>
                <h3>Monthly Spending</h3>
                <p>Travel expenses throughout the year</p>
              </div>
              <span className="chart-badge">2026</span>
            </div>

            <div
              className="chart"
              role="img"
              aria-label={`Monthly spending chart. ${monthlySummary || "No data available."}`}
            >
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
                    tickFormatter={(value) =>
                      `₹${Math.round(value / 1000)}k`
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

            <details className="chart-data-details">
              <summary>View monthly spending data</summary>
              <p>{monthlySummary || "No data available."}</p>
            </details>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>Spend by Category</h3>
                <p>Expense distribution</p>
              </div>
            </div>

            <div
              className="chart"
              role="img"
              aria-label={`Category spending chart. ${categorySummary || "No data available."}`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary?.categorySummary || []}
                  margin={{
                    top: 15,
                    right: 15,
                    left: 15,
                    bottom: 5,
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
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    interval={0}
                  />

                  <YAxis
                    tickFormatter={(value) =>
                      value >= 1000
                        ? `₹${Math.round(value / 1000)}k`
                        : `₹${value}`
                    }
                    tickLine={false}
                    axisLine={false}
                    width={65}
                    tickMargin={8}
                    tick={{ fontSize: 12, fill: "#64748b" }}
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

            <details className="chart-data-details">
              <summary>View category spending data</summary>
              <p>{categorySummary || "No data available."}</p>
            </details>
          </div>

          <div className="panel department-panel">
            <div className="panel-heading">
              <div>
                <h3>Department Spending</h3>
                <p>Spending share by department</p>
              </div>
            </div>

            <div className="donut-layout">
              <div
                className="donut"
                role="img"
                aria-label={`Department spending chart. ${departmentSummary || "No data available."}`}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={departmentChartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {departmentChartData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={colors[index % colors.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => money(Number(value))}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="legend">
                {departmentChartData.map((item, index) => (
                  <div key={item.name}>
                    <span>
                      <i
                        aria-hidden="true"
                        style={{
                          background: colors[index % colors.length],
                        }}
                      />
                      {item.name}
                    </span>
                    <b>{money(item.value)}</b>
                  </div>
                ))}
              </div>
            </div>

            <details className="chart-data-details">
              <summary>View department spending data</summary>
              <p>{departmentSummary || "No data available."}</p>
            </details>
          </div>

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

        <div className="panel table-panel">
          <div className="table-header">
            <div>
              <h3>Booking Transactions</h3>
              <p>View and manage individual travel expenses</p>
            </div>

            <div className="search-box">
              <Search size={16} aria-hidden="true" />
              <input
                aria-label="Search traveller or booking ID"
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
              <caption className="sr-only">
                Booking transactions with date, traveller, department,
                category, amount and payment status.
              </caption>

              <thead>
                <tr>
                  <th scope="col">ID</th>

                  <th scope="col" aria-sort={
                    sort === "date"
                      ? order === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }>
                    <button
                      type="button"
                      className="table-sort-button"
                      onClick={() => changeSort("date")}
                    >
                      Date
                      <span aria-hidden="true">
                        {sort === "date"
                          ? order === "asc" ? "↑" : "↓"
                          : "↕"}
                      </span>
                      <span className="sr-only">
                        {sort === "date"
                          ? `Currently sorted ${order === "asc" ? "ascending" : "descending"}`
                          : "Activate to sort by date"}
                      </span>
                    </button>
                  </th>

                  <th scope="col">Traveller</th>
                  <th scope="col">Department</th>
                  <th scope="col">Category</th>

                  <th scope="col" aria-sort={
                    sort === "amount"
                      ? order === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }>
                    <button
                      type="button"
                      className="table-sort-button"
                      onClick={() => changeSort("amount")}
                    >
                      Amount
                      <span aria-hidden="true">
                        {sort === "amount"
                          ? order === "asc" ? "↑" : "↓"
                          : "↕"}
                      </span>
                      <span className="sr-only">
                        {sort === "amount"
                          ? `Currently sorted ${order === "asc" ? "ascending" : "descending"}`
                          : "Activate to sort by amount"}
                      </span>
                    </button>
                  </th>

                  <th scope="col">Status</th>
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

          <div className="pagination">
            <span aria-live="polite">
              Showing {showingFrom} to {showingTo} of {total}
            </span>

            <div>
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1 || loading}
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
              >
                <ChevronLeft size={16} />
              </button>

              <b aria-live="polite">
                Page {page} of {totalPages}
              </b>

              <button
                type="button"
                aria-label="Next page"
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
