"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/apps/Renuity/shadcn/components/ui/chart";

export type SimpleBarChartProps = {
  data: ({ [key: string]: string | number } & { fill?: string })[];
  chartConfig: ChartConfig;
  showLegend?: boolean;
  xAxisKey: string;
  dataKeys?: string[];
};

export function SimpleBarChart({
  data,
  chartConfig,
  xAxisKey,
  dataKeys,
  showLegend,
}: SimpleBarChartProps) {
  return (
    <ChartContainer config={chartConfig}>
      <BarChart accessibilityLayer data={data}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey={xAxisKey}
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        {dataKeys?.map((el) => <Bar key={el} dataKey={el} radius={8} />)}
        {showLegend && <ChartLegend content={<ChartLegendContent />} />}
      </BarChart>
    </ChartContainer>
  );
}
