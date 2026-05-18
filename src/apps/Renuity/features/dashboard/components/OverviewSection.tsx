"use client";

import { DonutChart } from "@/apps/Renuity/components/DonutChart";
import { CustomLineChart } from "@/apps/Renuity/components/LineChart";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/apps/Renuity/shadcn/components/ui/card";
import { ChartConfig } from "@/apps/Renuity/shadcn/components/ui/chart";
import { motion } from "framer-motion";
import { useOverview } from "../store/useDashboard";
import { getCallStatusColor } from "../utils/colorMapping";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function OverviewSection() {
  const { data, isLoading } = useOverview();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-[3px] border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const kpis = [
    {
      label: "Total Calls Triggered",
      value: data?.kpis?.totalCallsTriggered
        ? data.kpis.totalCallsTriggered.toLocaleString("en-In")
        : "0",
    },
    {
      label: "Avg Conversation Time",
      value: data?.kpis?.avgConversationTime || "00m 00s",
    },
  ];

  const callStatus = data?.callStatusDistribution || [];
  const callTrend = data?.callTrend || [];

  // Process call trend data, handling null labels
  const processedCallTrend = callTrend
    .filter((el) => el != null && el.value != null) // Filter out null/undefined entries
    .map((el, index) => ({
      label: el.label ?? `Day ${index + 1}`, // Replace null labels with a placeholder
      value: el.value,
    }));

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={container}
        className="lg:col-span-12 grid grid-cols-2 md:grid-cols-2 gap-4"
      >
        {kpis.map((k) => (
          <motion.div key={k.label} variants={item}>
            <Card className="shadow-none">
              <CardHeader className="bg-gray-50 p-3 ">
                <CardTitle className="text-md text-gray-600 text-center">
                  {k.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold text-center">
                  {k.value}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        viewport={{ once: true }}
        className="lg:col-span-4"
      >
        <Card className="shadow-none border-0 bg-gray-50">
          <CardHeader>
            <CardTitle className="opacity-40 pointer-events-none">
              Call Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center gap-4">
            <div className="h-[250px] w-[250px]">
              <DonutChart
                data={callStatus.map((item) => ({
                  ...item,
                  fill: getCallStatusColor(item.label),
                }))}
                centerText={
                  callStatus?.reduce((acc, el) => acc + el?.value, 0) + ""
                }
                chartConfig={callStatus?.reduce((acc, el) => {
                  acc[el?.label] = {
                    label: el.label,
                    color: getCallStatusColor(el.label),
                  };
                  return acc;
                }, {} as ChartConfig)}
                showLegend
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        viewport={{ once: true }}
        className="lg:col-span-8"
      >
        <Card className="shadow-none border-0 bg-blue-50">
          <CardHeader>
            <CardTitle>Call Volume Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {processedCallTrend.length > 0 ? (
              <CustomLineChart
                data={processedCallTrend}
                chartConfig={processedCallTrend.reduce((acc, el) => {
                  acc[el.label] = { label: el.label };
                  return acc;
                }, {} as ChartConfig)}
              />
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
