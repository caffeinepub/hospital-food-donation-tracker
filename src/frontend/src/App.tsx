import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { useActor } from "./hooks/useActor";
import { useIsAdmin } from "./hooks/useIsAdmin";
import { DailyReport } from "./pages/DailyReport";
import { Dashboard } from "./pages/Dashboard";
import { FoodDistribution } from "./pages/FoodDistribution";
import { Hospitals } from "./pages/Hospitals";
import { Recipients } from "./pages/Recipients";

export type Page =
  | "dashboard"
  | "hospitals"
  | "recipients"
  | "food-distribution"
  | "daily-report";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [selectedHospitalId, setSelectedHospitalId] = useState<bigint | null>(
    null,
  );
  const [selectedHospitalName, setSelectedHospitalName] = useState("");
  const { actor, isFetching } = useActor();
  const { isAdmin } = useIsAdmin();
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (actor && !isFetching && !seeded && isAdmin) {
      setSeeded(true);
      actor.initSeedData().catch(() => {
        // silent fail if already seeded
      });
    }
  }, [actor, isFetching, seeded, isAdmin]);

  const handleSelectHospital = (id: bigint, name: string) => {
    setSelectedHospitalId(id);
    setSelectedHospitalName(name);
    setCurrentPage("food-distribution");
  };

  const handleNavigate = (page: Page) => {
    // Non-admins can only visit dashboard
    if (!isAdmin && page !== "dashboard") {
      setCurrentPage("dashboard");
      return;
    }
    setCurrentPage(page);
  };

  const renderPage = () => {
    // Guard: non-admins always see dashboard
    if (!isAdmin && currentPage !== "dashboard") {
      return <Dashboard onNavigate={handleNavigate} />;
    }

    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={handleNavigate} />;
      case "hospitals":
        return <Hospitals onSelectHospital={handleSelectHospital} />;
      case "recipients":
        return <Recipients />;
      case "food-distribution":
        if (selectedHospitalId === null) {
          setCurrentPage("hospitals");
          return null;
        }
        return (
          <FoodDistribution
            hospitalId={selectedHospitalId}
            hospitalName={selectedHospitalName}
            onBack={() => setCurrentPage("hospitals")}
          />
        );
      case "daily-report":
        return <DailyReport />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        isAdmin={isAdmin}
      />
      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 pt-16 md:pt-0 p-6 md:p-8 animate-fade-in">
          {renderPage()}
        </div>
        <footer className="no-print px-8 py-4 border-t border-border/50 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with{" "}
          <span className="text-destructive">♥</span> using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </footer>
      </main>
      <Toaster richColors position="top-right" />
    </div>
  );
}
