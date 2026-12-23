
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

    const filtered = bookings.filter((booking) => {
      return (
        booking.date >= from &&
        booking.date <= to &&
        (category === "All" || booking.category === category) &&
        (dept === "All" || booking.dept === dept)
      );
    });

    const validBookings = filtered.filter(
      (booking) => booking.status !== "Cancelled"
    );

    const totalSpend = validBookings.reduce(
      (sum, booking) => sum + booking.amount,
      0
    );

    const paidBookings = filtered.filter(
      (booking) => booking.status === "Paid"
    ).length;

    const monthlyTrend = Array.from({ length: 12 }, (_, index) => {
      const month = String(index + 1).padStart(2, "0");

      const amount = validBookings
        .filter((booking) => booking.date.slice(5, 7) === month)
        .reduce((sum, booking) => sum + booking.amount, 0);

      return {
        month: new Date(2026, index, 1).toLocaleString("en-IN", {
          month: "short",
        }),
        amount,
      };
    });

    const categorySummary = Array.from(
      new Set(bookings.map((booking) => booking.category))
    )
      .map((name) => ({
        name,
        amount: validBookings
          .filter((booking) => booking.category === name)
          .reduce((sum, booking) => sum + booking.amount, 0),
      }))
      .filter((item) => item.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    const departmentSummary = Array.from(
      new Set(bookings.map((booking) => booking.dept))
    )
      .map((name) => ({
        name,
        value: validBookings
          .filter((booking) => booking.dept === name)
          .reduce((sum, booking) => sum + booking.amount, 0),
      }))
      .filter((item) => item.value > 0);

    return NextResponse.json({
      success: true,
      kpis: {
        totalSpend,
        totalBookings: filtered.length,
        averageBooking: filtered.length
          ? totalSpend / filtered.length
          : 0,
        paidBookings,
      },
      monthlyTrend,
      categorySummary,
      departmentSummary,
    });
  } catch (error) {
    console.error("Summary API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to generate spending summary",
      },
      { status: 500 }
    );
  }
}
