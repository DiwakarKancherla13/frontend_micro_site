"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/apps/Renuity/shadcn/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/apps/Renuity/shadcn/components/ui/table";
import { useFollowUps } from "../store/useDashboard";

export default function FollowUpSection() {
  const { data, isLoading } = useFollowUps();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-[3px] border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const followups = data?.followUps || [];
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        viewport={{ once: true }}
        className="lg:col-span-4"
      >
        <Card>
          <CardHeader>
            <CardTitle>Total Follow-up Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold">{followups.length}</div>
            <p className="text-sm text-muted-foreground">
              Awaiting or scheduled
            </p>
          </CardContent>
        </Card>
      </motion.div> */}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        viewport={{ once: true }}
        className="lg:col-span-12"
      >
        <Card className="shadow-none border-0">
          <CardHeader>
            <CardTitle className="opacity-40 pointer-events-none">
              Follow-up Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lead Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Follow-up Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {followups.map((f, i) => (
                  <motion.tr
                    key={f.id}
                    initial={{ opacity: 0, y: 6 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: i * 0.03 }}
                    viewport={{ once: true }}
                    className="border-b"
                  >
                    <TableCell className="font-medium">{f.name}</TableCell>
                    <TableCell>{f.phone}</TableCell>
                    <TableCell>{f.date}</TableCell>
                    <TableCell>{f.status}</TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
