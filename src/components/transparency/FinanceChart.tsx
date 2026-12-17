interface ChartRow {
  fy: number;
  revenue: number;
  expenses: number;
}

export default function FinanceChart({
  rows,
  revenueLabel,
  expensesLabel,
  summary,
}: {
  rows: ChartRow[];
  revenueLabel: string;
  expensesLabel: string;
  summary: string;
}) {
  const max = Math.max(1, ...rows.flatMap(row => [row.revenue, row.expenses]));
  const width = 640;
  const height = 220;
  const padLeft = 8;
  const padBottom = 28;
  const group = (width - padLeft) / Math.max(rows.length, 1);

  return (
    <figure>
      <div className="mb-3 flex flex-wrap gap-4 text-sm text-ink">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-lagoon" aria-hidden />
          {revenueLabel}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-sun" aria-hidden />
          {expensesLabel}
        </span>
      </div>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={summary}
          className="min-w-[36rem] w-full"
        >
          {rows.map((row, index) => {
            const x = padLeft + index * group;
            const bar = Math.max(4, group * 0.28);
            const revenueH = (row.revenue / max) * (height - padBottom - 8);
            const expensesH = (row.expenses / max) * (height - padBottom - 8);
            const base = height - padBottom;
            return (
              <g key={row.fy}>
                <rect
                  x={x + group * 0.18}
                  y={base - revenueH}
                  width={bar}
                  height={revenueH}
                  rx="2"
                  className="fill-lagoon"
                >
                  <title>
                    {row.fy} {revenueLabel}: {row.revenue}
                  </title>
                </rect>
                <rect
                  x={x + group * 0.18 + bar + 2}
                  y={base - expensesH}
                  width={bar}
                  height={expensesH}
                  rx="2"
                  className="fill-sun"
                >
                  <title>
                    {row.fy} {expensesLabel}: {row.expenses}
                  </title>
                </rect>
                <text
                  x={x + group * 0.42}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-muted"
                  fontSize="11"
                >
                  {row.fy}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </figure>
  );
}
