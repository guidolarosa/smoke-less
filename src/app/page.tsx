import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="space-y-3">
          <h1 className="text-4xl font-semibold tracking-tight">SmokeLess</h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Preparation-first smoking cessation.
            <br />
            No shame. No pressure. Your pace.
          </p>
        </div>

        <div className="space-y-3 pt-4">
          <Link href="/register" className="block">
            <Button size="lg" className="w-full text-base">
              Get started
            </Button>
          </Link>
          <Link href="/login" className="block">
            <Button variant="ghost" size="lg" className="w-full text-base">
              I already have an account
            </Button>
          </Link>
        </div>

        <div className="pt-8 space-y-4 text-sm text-muted-foreground">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <p className="font-medium text-foreground">Prepare</p>
              <p>Understand your habits first</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-foreground">Reduce</p>
              <p>Gently, at your own pace</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-foreground">Quit</p>
              <p>When you feel ready</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
