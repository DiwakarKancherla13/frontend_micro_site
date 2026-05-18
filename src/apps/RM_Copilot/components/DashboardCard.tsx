import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { type LucideIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface DashboardCardProps {
  title: string;
  icon: LucideIcon;
  content: string;
  loading: boolean;
  fullWidth?: boolean;
}

export function DashboardCard({
  title,
  icon: Icon,
  content,
  loading,
  fullWidth,
}: DashboardCardProps) {
  return (
    <Card
      className={`transition-all duration-300 hover:shadow-lg ${
        fullWidth ? "col-span-full" : ""
      }`}
    >
      <CardHeader className="flex flex-row items-center gap-3 pb-3 border-b">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ) : content ? (
          <article
            className="
              max-w-none text-sm leading-relaxed text-foreground
              [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-foreground [&_h1]:mt-2 [&_h1]:mb-4 [&_h1]:pb-2 [&_h1]:border-b
              [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_h2]:mt-6 [&_h2]:mb-3
              [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-foreground [&_h3]:mt-5 [&_h3]:mb-2
              [&_h4]:text-sm [&_h4]:font-semibold [&_h4]:text-foreground [&_h4]:mt-4 [&_h4]:mb-2
              [&_p]:my-2 [&_p]:text-muted-foreground
              [&_strong]:text-foreground [&_strong]:font-semibold
              [&_ul]:my-2 [&_ul]:pl-5 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:text-muted-foreground
              [&_ol]:my-2 [&_ol]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:text-muted-foreground
              [&_li]:marker:text-primary
              [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2
              [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_code]:font-mono
              [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:rounded-md [&_pre]:overflow-x-auto [&_pre]:my-3
              [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:bg-primary/5 [&_blockquote]:pl-4 [&_blockquote]:pr-3 [&_blockquote]:py-2 [&_blockquote]:my-3 [&_blockquote]:rounded-r [&_blockquote]:italic [&_blockquote]:text-foreground
              [&_hr]:my-6 [&_hr]:border-border
              [&_table]:w-full [&_table]:my-4 [&_table]:border-collapse [&_table]:overflow-hidden [&_table]:rounded-lg [&_table]:border [&_table]:border-border
              [&_thead]:bg-muted/60
              [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-semibold [&_th]:text-foreground [&_th]:uppercase [&_th]:tracking-wide [&_th]:border-b [&_th]:border-border
              [&_td]:px-3 [&_td]:py-2 [&_td]:text-sm [&_td]:text-muted-foreground [&_td]:border-b [&_td]:border-border/50 [&_td]:align-top
              [&_tbody_tr:hover]:bg-muted/30
              [&_tbody_tr:last-child_td]:border-b-0
            "
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
          </article>
        ) : (
          <p className="text-sm text-muted-foreground/50 italic">
            No data yet. Submit a query to get started.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
