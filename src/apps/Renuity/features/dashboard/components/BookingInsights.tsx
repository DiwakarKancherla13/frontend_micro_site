"use client";

import { DonutChart } from "@/apps/Renuity/components/DonutChart";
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
import moment from "moment";
import { useBookingInsights } from "../store/useDashboard";
import {
  generateColorFromLabel
} from "../utils/colorMapping";

export default function BookingInsights() {
  const { data, isLoading } = useBookingInsights();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-[3px] border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const bookingPct = data?.bookingPercentage || 0;
  const bookingBreakdown = data?.bookingBreakdown || [];
  const bookingDetails = data?.recentBookings || [];
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        viewport={{ once: true }}
        className="lg:col-span-4 flex flex-col gap-6"
      >
        <Card className="shadow-none h-fit">
          <CardHeader className="p-3 text-center bg-gray-50">
            <CardTitle className="text-md opacity-40 pointer-events-none">
              Booking %
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-3xl font-semibold">{bookingPct}%</div>
            <p className="text-sm text-muted-foreground">Out of total calls</p>
          </CardContent>
        </Card>
        <Card className="h-full min-h-fit shadow-none">
          <CardHeader>
            <CardTitle>Booking Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            {bookingBreakdown.length > 0 ? (
              <div className="h-full w-full">
                <DonutChart
                  data={bookingBreakdown.map((item) => ({
                    ...item,
                    fill: generateColorFromLabel(item.label),
                  }))}
                  chartConfig={bookingBreakdown?.reduce((acc, el) => {
                    acc[el?.label] = {
                      label: el.label,
                      color: generateColorFromLabel(el.label),
                    };
                    return acc;
                  }, {} as ChartConfig)}
                  showLegend
                  centerText={
                    bookingBreakdown?.reduce((acc, el) => acc + el?.value, 0) +
                      "" || "0"
                  }
                />
              </div>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        viewport={{ once: true }}
        className="lg:col-span-8"
      >
        <Card className="h-full shadow-none border-0 bg-gray-50">
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {bookingDetails.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Lead Name</TableHead>
                    <TableHead>Booking Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Assigned Agent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookingDetails.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.name}</TableCell>
                      <TableCell>{b.type}</TableCell>
                      <TableCell>
                        {b.date
                          ? moment(b.date)?.format("DD MMM YYYY, HH:mm A")
                          : ""}
                      </TableCell>
                      <TableCell>{b.agent}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex items-center justify-center h-[200px] text-muted-foreground">
                No bookings available
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
