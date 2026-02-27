import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Building2,
  Phone,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { useState } from "react";
import { useRecipientsByHospital } from "../hooks/useQueries";

interface FoodDistributionProps {
  hospitalId: bigint;
  hospitalName: string;
  onBack: () => void;
}

interface RowState {
  quantity: string;
  given: boolean;
}

export function FoodDistribution({
  hospitalId,
  hospitalName,
  onBack,
}: FoodDistributionProps) {
  const { data: recipients, isLoading } = useRecipientsByHospital(hospitalId);

  // Local state: keyed by recipient id string
  const [rowStates, setRowStates] = useState<Record<string, RowState>>({});

  const getRowState = (id: string): RowState =>
    rowStates[id] ?? { quantity: "", given: false };

  const updateQuantity = (id: string, quantity: string) => {
    setRowStates((prev) => ({
      ...prev,
      [id]: { ...getRowState(id), quantity },
    }));
  };

  const toggleGiven = (id: string) => {
    setRowStates((prev) => ({
      ...prev,
      [id]: { ...getRowState(id), given: !getRowState(id).given },
    }));
  };

  const givenCount = Object.values(rowStates).filter((s) => s.given).length;
  const total = recipients?.length ?? 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors group"
        aria-label="Back to hospitals"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to Hospitals
      </button>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-primary uppercase tracking-wide">
              {hospitalName}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Food Distribution
          </h1>
          <p className="text-muted-foreground mt-1">
            Track food given to each patient — enter quantity and mark as given
            when complete
          </p>
        </div>
        {!isLoading && total > 0 && (
          <div className="flex-shrink-0 text-right">
            <div className="text-2xl font-bold text-foreground font-display">
              {givenCount}
              <span className="text-muted-foreground font-normal text-lg">
                /{total}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              patients served
            </p>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {!isLoading && total > 0 && (
        <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${(givenCount / total) * 100}%` }}
            role="progressbar"
            tabIndex={0}
            aria-valuenow={givenCount}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-label={`${givenCount} of ${total} patients served`}
          />
        </div>
      )}

      {/* Table */}
      <Card className="shadow-card overflow-hidden">
        {isLoading ? (
          <CardContent className="pt-4 space-y-2">
            {["s1", "s2", "s3", "s4", "s5"].map((key) => (
              <Skeleton key={key} className="h-14 w-full" />
            ))}
          </CardContent>
        ) : !recipients || recipients.length === 0 ? (
          <CardContent className="py-16 text-center">
            <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="font-medium text-muted-foreground">
              No patients registered at this hospital
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Go to Recipients to add patients for{" "}
              <span className="font-medium">{hospitalName}</span>
            </p>
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="font-medium text-xs uppercase tracking-wide text-muted-foreground w-[220px]">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      Patient Phone
                    </div>
                  </TableHead>
                  <TableHead className="font-medium text-xs uppercase tracking-wide text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <UtensilsCrossed className="w-3.5 h-3.5" />
                      Quantity of Food
                    </div>
                  </TableHead>
                  <TableHead className="font-medium text-xs uppercase tracking-wide text-muted-foreground w-[100px] text-center">
                    Given
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recipients.map((recipient, idx) => {
                  const id = recipient.id.toString();
                  const state = getRowState(id);
                  return (
                    <TableRow
                      key={id}
                      className={`transition-colors animate-fade-in ${
                        state.given
                          ? "bg-success/8 hover:bg-success/12"
                          : "hover:bg-muted/20"
                      }`}
                      style={{ animationDelay: `${idx * 30}ms` }}
                    >
                      {/* Phone */}
                      <TableCell>
                        <div
                          className={`flex items-center gap-1.5 text-sm ${
                            state.given
                              ? "text-muted-foreground line-through decoration-muted-foreground/50"
                              : "text-foreground"
                          }`}
                        >
                          <Phone className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0" />
                          <span className="font-mono text-[13px]">
                            {recipient.phoneNumber}
                          </span>
                        </div>
                      </TableCell>

                      {/* Quantity input */}
                      <TableCell>
                        <Input
                          type="text"
                          placeholder="e.g., 2 portions"
                          value={state.quantity}
                          onChange={(e) => updateQuantity(id, e.target.value)}
                          disabled={state.given}
                          className={`h-8 text-sm w-full max-w-[200px] transition-opacity ${
                            state.given ? "opacity-50" : ""
                          }`}
                          aria-label={`Quantity for ${recipient.phoneNumber}`}
                        />
                      </TableCell>

                      {/* Given checkbox */}
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          <Checkbox
                            checked={state.given}
                            onCheckedChange={() => toggleGiven(id)}
                            aria-label={`Mark food as given to ${recipient.phoneNumber}`}
                            className={`w-5 h-5 transition-colors ${
                              state.given
                                ? "data-[state=checked]:bg-success data-[state=checked]:border-success"
                                : ""
                            }`}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Legend */}
      {!isLoading && total > 0 && (
        <div className="flex items-center gap-5 text-xs text-muted-foreground justify-end">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm border border-border bg-card" />
            <span>Pending</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-success/30 border border-success/50" />
            <span>Food given</span>
          </div>
        </div>
      )}
    </div>
  );
}
