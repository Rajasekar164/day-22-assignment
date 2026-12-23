
export type BookingStatus = "Paid" | "Pending" | "Cancelled";

export type Booking = {
  id: number;
  date: string;
  dept: string;
  category: string;
  traveller: string;
  amount: number;
  status: BookingStatus;
};

const categories = ["Flights", "Hotels", "Cabs", "Meals", "Other"];
const departments = ["Engineering", "HR", "Finance", "Sales", "Marketing"];
const travellers = [
  "A. Sharma",
  "R. Nair",
  "M. Khan",
  "P. Kumar",
  "S. Reddy",
  "V. Das",
  "K. Rao",
];

export const bookings: Booking[] = Array.from(
  { length: 360 },
  (_, i) => {
    const month = i % 12;
    const day = (i % 27) + 1;

    return {
      id: 1001 + i,
      date: `2026-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      dept: departments[(i * 3 + 1) % departments.length],
      category: categories[(i * 7 + Math.floor(i / 5)) % categories.length],
      traveller: travellers[i % travellers.length],
      amount: 2500 + ((i * 1739) % 18000),
      status:
        i % 9 === 0
          ? "Pending"
          : i % 13 === 0
            ? "Cancelled"
            : "Paid",
    };
  }
);
