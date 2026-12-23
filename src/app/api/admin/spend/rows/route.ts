
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { bookings } from "@/lib/bookings";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: Request) {
  await connection();

  try {
    const authorized = await requireAdmin();

    if (!authorized) {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden: Admin access required",
        },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);

    const from = searchParams.get("from") || "2026-01-01";
    const to = searchParams.get("to") || "2026-12-31";
    const category = searchParams.get("category") || "All";
    const dept = searchParams.get("dept") || "All";
    const search = searchParams.get("search") || "";

    const page = Math.max(
      1,
      Number(searchParams.get("page")) || 1
    );

    const pageSize = Math.min(
      100,
      Math.max(1, Number(searchParams.get("pageSize")) || 10)
    );

    const sort = searchParams.get("sort") || "date";
    const order =
      searchParams.get("order") === "asc" ? "asc" : "desc";

    const filtered = bookings.filter((booking) => {
      return (
        booking.date >= from &&
        booking.date <= to &&
        (category === "All" || booking.category === category) &&
        (dept === "All" || booking.dept === dept) &&
        (
          booking.traveller.toLowerCase().includes(search.toLowerCase()) ||
          String(booking.id).includes(search)
        )
      );
    });

    filtered.sort((a, b) => {
      const result =
        sort === "amount"
          ? a.amount - b.amount
          : a.date.localeCompare(b.date);

      return order === "asc" ? result : -result;
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);

    const startIndex = (safePage - 1) * pageSize;

    const rows = filtered.slice(
      startIndex,
      startIndex + pageSize
    );

    return NextResponse.json({
      success: true,
      data: rows,
      pagination: {
        page: safePage,
        pageSize,
        total,
        totalPages,
        showingFrom: total ? startIndex + 1 : 0,
        showingTo: Math.min(startIndex + pageSize, total),
      },
    });
  } catch (error) {
    console.error("Rows API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch booking records",
      },
      { status: 500 }
    );
  }
}
