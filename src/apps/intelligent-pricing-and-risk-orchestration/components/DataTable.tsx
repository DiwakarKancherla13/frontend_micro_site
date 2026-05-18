import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/table";
import { Skeleton } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/skeleton";

interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyMessage?: string;
}

export function DataTable<T>({ columns, data, isLoading, emptyMessage = "No data available" }: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="card-elevated overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {columns.map((col) => (
                <TableHead key={String(col.key)} className="font-semibold text-foreground">{col.header}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                {columns.map((col) => (
                  <TableCell key={String(col.key)}><Skeleton className="h-4 w-full" /></TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }
  if (data.length === 0) {
    return <div className="card-elevated p-12 text-center"><p className="text-muted-foreground">{emptyMessage}</p></div>;
  }
  return (
    <div className="card-elevated overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {columns.map((col) => (
              <TableHead key={String(col.key)} className="font-semibold text-foreground">{col.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item, index) => (
            <TableRow key={index} className="hover:bg-muted/30 transition-colors">
              {columns.map((col) => (
                <TableCell key={String(col.key)} className="text-sm">
                  {col.render ? col.render(item) : String((item as Record<string, unknown>)[col.key as string] ?? "")}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
