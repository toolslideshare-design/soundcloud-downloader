import { logoutAction } from "@/actions/admin/auth";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

type AdminHeaderProps = {
  title: string;
  description?: string;
};

export function AdminHeader({ title, description }: AdminHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-1 pt-12 lg:pt-0">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h1>
        {description ? (
          <p className="text-sm text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      <form action={logoutAction}>
        <Button type="submit" variant="outline" size="sm" className="gap-2">
          <LogOut className="size-4" />
          Logout
        </Button>
      </form>
    </div>
  );
}
