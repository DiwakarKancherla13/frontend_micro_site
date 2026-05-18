"use client";

import { DonutChart } from "@/apps/Renuity/components/DonutChart";
import { SimpleBarChart } from "@/apps/Renuity/components/SimpleBarChart";
import { Button } from "@/apps/Renuity/shadcn/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/apps/Renuity/shadcn/components/ui/card";
import { ChartConfig } from "@/apps/Renuity/shadcn/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/apps/Renuity/shadcn/components/ui/table";
import { motion } from "framer-motion";
import { useConversationInsights } from "../store/useDashboard";
import {
  getConversationRatioColor,
  getKeywordColor,
} from "../utils/colorMapping";

export default function ConversationInsights() {
  const { data, isLoading } = useConversationInsights();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-[3px] border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const conversationRatio = data?.conversationRatio || [];
  const keywords = data?.keywords || [];
  const unanswered = data?.unansweredQueries || [];
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <motion.div
        initial={{ x: -16, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        viewport={{ once: true }}
        className="lg:col-span-6 "
      >
        <Card className="shadow-none h-full">
          <CardHeader>
            <CardTitle className="opacity-40 pointer-events-none">
              Conversation Ratio
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center gap-4">
            <div className="w-full h-full">
              <DonutChart
                data={conversationRatio.map((item) => ({
                  ...item,
                  fill: getConversationRatioColor(item.label),
                }))}
                chartConfig={conversationRatio?.reduce((acc, el) => {
                  acc[el?.label] = {
                    label: el.label,
                    color: getConversationRatioColor(el.label),
                  };
                  return acc;
                }, {} as ChartConfig)}
                showLegend
                centerText="100"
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
        className="lg:col-span-6"
      >
        <Card className="h-full shadow-none border-0 bg-gray-50">
          <CardHeader>
            <CardTitle className="opacity-40 pointer-events-none">
              Keyword Heatmap (Mock)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={
                keywords.map((item) => ({
                  ...item,
                  fill: getKeywordColor(item.label),
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                })) as any
              }
              chartConfig={keywords?.reduce((acc, curr) => {
                acc[curr.label] = {
                  label: curr?.label.toUpperCase(),
                  color: getKeywordColor(curr.label),
                };
                return acc;
              }, {} as ChartConfig)}
              showLegend
              xAxisKey="label"
              dataKeys={["value"]}
            />
            {/* <BarChart data={keywords} showLegend /> */}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        viewport={{ once: true }}
        className="lg:col-span-12"
      >
        <Card className="shadow-none bg-gray-50 border-0">
          <CardHeader>
            <CardTitle className="opacity-40 pointer-events-none">
              Unanswered Queries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Question</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Escalation Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unanswered.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.question}</TableCell>
                    <TableCell>{u.timestamp}</TableCell>
                    <TableCell>
                      {u.escalated ? "Escalated" : "Pending"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm">
                        Escalate
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
