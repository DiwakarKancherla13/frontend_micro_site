"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/apps/Renuity/shadcn/components/ui/chart";

export type LineChartProps = {
  data: { label: string; value: number }[];
  chartConfig: ChartConfig;
};

export function CustomLineChart({ data, chartConfig }: LineChartProps) {
  return (
    <ChartContainer
      config={chartConfig}
      className="aspect-auto h-[250px] w-full"
    >
      <LineChart
        accessibilityLayer
        data={data}
        margin={{
          left: 12,
          right: 12,
        }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={32}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          dataKey={"value"}
          tickFormatter={(value) => value.toLocaleString()}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent className="w-[150px]" nameKey="label" />
          }
        />
        <Line dataKey={"value"} type="monotone" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartContainer>
  );
}
