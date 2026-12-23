
type ChartSummaryProps = {
  title: string;
  description: string;
  items: {
    name: string;
    value: number;
  }[];
};

export default function ChartSummary({
  title,
  description,
  items,
}: ChartSummaryProps) {
  return (
    <section
      className="chart-summary"
      aria-label={`${title} data summary`}
    >
      <h4>{title} – Data Summary</h4>
      <p>{description}</p>

      {items.length === 0 ? (
        <p>No data available for the selected filters.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.name}>
              <span>{item.name}</span>
              <strong>
                ₹
                {item.value.toLocaleString("en-IN", {
                  maximumFractionDigits: 0,
                })}
              </strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
