import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts';

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Unknown date'
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function RatingHistoryChart({ history, foodName }) {
  if (history.length === 0) {
    return (
      <p className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
        No rating history has been recorded yet.
      </p>
    );
  }

  const chartData = history.map((entry) => ({
    ...entry,
    timestamp: new Date(entry.matchup_time).getTime(),
    rating: Number(entry.rating),
  }));
  const chartConfig = {
    rating: {
      label: 'Rating',
      color: 'var(--chart-1)',
    },
  };

  return (
    <ChartContainer
      config={chartConfig}
      className="min-h-[240px] w-full"
      aria-label={`Rating history for ${foodName}`}
    >
      <LineChart
        accessibilityLayer
        data={chartData}
        margin={{ top: 12, right: 12, left: 8, bottom: 0 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="timestamp"
          type="number"
          scale="time"
          domain={['dataMin', 'dataMax']}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={24}
          tickFormatter={(value) => {
            const date = new Date(value);
            return Number.isNaN(date.getTime())
              ? ''
              : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          }}
        />
        <YAxis
          dataKey="rating"
          type="number"
          domain={['dataMin - 25', 'dataMax + 25']}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={44}
          allowDecimals={false}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              labelFormatter={(value, payload) =>
                formatDate(payload?.[0]?.payload?.matchup_time ?? value)
              }
              formatter={(value, _name, item) => (
                <div className="flex flex-col gap-1">
                  <span className="text-muted-foreground">
                    {item.payload.result} vs {item.payload.opponent_name}
                  </span>
                  <span className="font-mono font-semibold tabular-nums">{value}</span>
                </div>
              )}
            />
          }
        />
        <Line
          dataKey="rating"
          type="monotone"
          stroke="var(--color-rating)"
          strokeWidth={2}
          dot={{ fill: 'var(--color-rating)', r: 3 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ChartContainer>
  );
}

export default RatingHistoryChart;
