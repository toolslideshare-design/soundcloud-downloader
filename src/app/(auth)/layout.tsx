import { GradientBackground } from "@/components/layout/gradient-background";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GradientBackground className="min-h-dvh">
      <div className="flex min-h-dvh flex-col">{children}</div>
    </GradientBackground>
  );
}
