import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  CalendarCheck,
  Clock,
  HeartHandshake,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { useMemo } from "react";
import type { Page } from "../App";
import { useIsAdmin } from "../hooks/useIsAdmin";
import { useDonations, useHospitals, useTotals } from "../hooks/useQueries";

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  color,
  loading,
}: {
  title: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
  color: string;
  loading?: boolean;
}) {
  return (
    <Card className="shadow-card hover:shadow-card-hover transition-shadow duration-200">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div
          className={`flex items-center justify-center w-9 h-9 rounded-lg ${color}`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <p className="text-3xl font-display font-bold text-foreground">
            {value}
          </p>
        )}
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { data: totals, isLoading: totalsLoading } = useTotals();
  const { data: donations, isLoading: donationsLoading } = useDonations();
  const { data: hospitals } = useHospitals();
  const { isAdmin } = useIsAdmin();

  const today = new Date().toISOString().split("T")[0];

  const todayDonations = useMemo(() => {
    if (!donations) return 0;
    return donations.filter((d) => d.date === today).length;
  }, [donations, today]);

  const recentDonations = useMemo(() => {
    if (!donations) return [];
    return [...donations]
      .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
      .slice(0, 8);
  }, [donations]);

  const getHospitalName = (id: bigint) => {
    return hospitals?.find((h) => h.id === id)?.name ?? "Unknown";
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        {isAdmin && (
          <Button
            onClick={() => onNavigate("hospitals")}
            className="hidden sm:flex items-center gap-2"
          >
            <UtensilsCrossed className="w-4 h-4" />
            Distribute Food
          </Button>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Donations"
          value={totals?.donations ?? 0}
          icon={HeartHandshake}
          description="All time"
          color="bg-primary/10 text-primary"
          loading={totalsLoading}
        />
        <StatCard
          title="Today's Donations"
          value={todayDonations}
          icon={CalendarCheck}
          description="Logged today"
          color="bg-success/10 text-success"
          loading={donationsLoading}
        />
        <StatCard
          title="Hospitals"
          value={totals?.hospitals ?? 0}
          icon={Building2}
          description="Registered"
          color="bg-chart-2/10 text-chart-2"
          loading={totalsLoading}
        />
        <StatCard
          title="Recipients"
          value={totals?.recipients ?? 0}
          icon={Users}
          description="Registered patients"
          color="bg-chart-4/10 text-chart-4"
          loading={totalsLoading}
        />
      </div>

      {/* Recent Donations */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <h2 className="font-display text-lg font-semibold">
              Recent Donations
            </h2>
          </div>
          {isAdmin && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("daily-report")}
              className="text-primary hover:text-primary/80 text-xs"
            >
              View Full Report →
            </Button>
          )}
        </div>

        <Card className="shadow-card">
          {donationsLoading ? (
            <CardContent className="pt-4 space-y-3">
              {["s1", "s2", "s3", "s4", "s5"].map((key) => (
                <Skeleton key={key} className="h-12 w-full" />
              ))}
            </CardContent>
          ) : recentDonations.length === 0 ? (
            <CardContent className="py-12 text-center">
              <TrendingUp className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">
                No donations logged yet.
              </p>
              {isAdmin && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => onNavigate("hospitals")}
                >
                  Start Distributing Food
                </Button>
              )}
            </CardContent>
          ) : (
            <div className="divide-y divide-border/60">
              {recentDonations.map((donation, idx) => (
                <div
                  key={donation.id.toString()}
                  className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <HeartHandshake className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {donation.foodItem}{" "}
                      <span className="text-muted-foreground font-normal">
                        × {donation.quantity}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {getHospitalName(donation.hospitalId)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <Badge
                      variant="secondary"
                      className="text-[10px] px-2 py-0"
                    >
                      {donation.donorName}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">
                      {donation.date}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Quick actions — admin only */}
      {isAdmin && (
        <div className="grid sm:grid-cols-2 gap-4">
          <Card
            className="shadow-card hover:shadow-card-hover transition-all duration-200 cursor-pointer group"
            onClick={() => onNavigate("hospitals")}
          >
            <CardContent className="flex items-center gap-4 pt-5 pb-5">
              <div className="w-10 h-10 rounded-lg bg-chart-2/10 flex items-center justify-center group-hover:bg-chart-2/20 transition-colors">
                <Building2 className="w-5 h-5 text-chart-2" />
              </div>
              <div>
                <p className="font-medium text-sm">Manage Hospitals</p>
                <p className="text-xs text-muted-foreground">
                  Add or view hospital records
                </p>
              </div>
            </CardContent>
          </Card>
          <Card
            className="shadow-card hover:shadow-card-hover transition-all duration-200 cursor-pointer group"
            onClick={() => onNavigate("recipients")}
          >
            <CardContent className="flex items-center gap-4 pt-5 pb-5">
              <div className="w-10 h-10 rounded-lg bg-chart-4/10 flex items-center justify-center group-hover:bg-chart-4/20 transition-colors">
                <Users className="w-5 h-5 text-chart-4" />
              </div>
              <div>
                <p className="font-medium text-sm">Manage Recipients</p>
                <p className="text-xs text-muted-foreground">
                  View and register patients
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
