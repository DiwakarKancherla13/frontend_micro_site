"use client";

import * as React from "react";
import { Label, Pie, PieChart } from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/apps/Renuity/shadcn/components/ui/chart";

export type DonutChartProps = {
  data: { label: string; value: number; fill?: string }[];
  chartConfig: ChartConfig;
  centerText?: string;
  centerSubText?: string;
  showLegend?: boolean;
};

export function DonutChart({
  data,
  chartConfig,
  centerText,
  centerSubText,
  showLegend,
}: DonutChartProps) {
  console.log(data, chartConfig);
  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square max-h-[400px]"
    >
      <PieChart>
        <ChartTooltip
          //   cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Pie
        
          data={data}
          dataKey="value"
          nameKey="label"
          innerRadius={70}
          strokeWidth={5}

        >
          <Label
            content={({ viewBox }) => {
              if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                return (
                  <text
                    x={viewBox.cx}
                    y={viewBox.cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    <tspan
                      x={viewBox.cx}
                      y={viewBox.cy}
                      className="fill-foreground text-3xl font-bold"
                    >
                      {centerText}
                    </tspan>
                    {centerSubText && (
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) + 24}
                        className="fill-muted-foreground"
                      >
                        {centerSubText}
                      </tspan>
                    )}
                  </text>
                );
              }
            }}
          />
        </Pie>
        {showLegend && (
          <ChartLegend content={<ChartLegendContent />} className="flex-wrap" />
        )}
      </PieChart>
    </ChartContainer>
  );
}
