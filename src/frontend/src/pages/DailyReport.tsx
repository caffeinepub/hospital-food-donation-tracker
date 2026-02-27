import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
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
  Building2,
  ChevronRight,
  Download,
  FileBarChart2,
  Filter,
  HeartHandshake,
  Printer,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  useDonationsByDateHospital,
  useHospitals,
  useRecipients,
} from "../hooks/useQueries";

export function DailyReport() {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [filterHospital, setFilterHospital] = useState<string>("all");

  const { data: hospitals } = useHospitals();
  const { data: recipients } = useRecipients();

  const selectedHospitalId =
    filterHospital !== "all" ? BigInt(filterHospital) : null;

  const { data: donations, isLoading } = useDonationsByDateHospital(
    selectedDate,
    selectedHospitalId,
  );

  const enrichedDonations = useMemo(() => {
    if (!donations) return [];
    return donations.map((d) => {
      const recipient = recipients?.find((r) => r.id === d.recipientId);
      const hospital = hospitals?.find((h) => h.id === d.hospitalId);
      return {
        ...d,
        phoneNumber: recipient?.phoneNumber ?? "-",
        hospitalName: hospital?.name ?? "Unknown",
      };
    });
  }, [donations, hospitals, recipients]);

  const totals = useMemo(() => {
    const uniqueRecipients = new Set(
      enrichedDonations.map((d) => d.recipientId.toString()),
    );
    const uniqueHospitals = new Set(
      enrichedDonations.map((d) => d.hospitalId.toString()),
    );
    return {
      donations: enrichedDonations.length,
      recipients: uniqueRecipients.size,
      hospitals: uniqueHospitals.size,
    };
  }, [enrichedDonations]);

  // Export CSV
  const handleExportCSV = () => {
    if (enrichedDonations.length === 0) return;

    const headers = [
      "Phone Number",
      "Hospital",
      "Food Item",
      "Quantity",
      "Donor",
      "Date",
    ];

    const rows = enrichedDonations.map((d) => [
      d.phoneNumber,
      d.hospitalName,
      d.foodItem,
      d.quantity,
      d.donorName,
      d.date,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const hospitalSuffix =
      filterHospital !== "all"
        ? `-${(hospitals?.find((h) => h.id.toString() === filterHospital)?.name ?? "hospital").replace(/\s+/g, "-")}`
        : "";
    a.download = `food-donations-${selectedDate}${hospitalSuffix}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Print
  const handlePrint = () => {
    window.print();
  };

  const formattedDate = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  const selectedHospitalName =
    filterHospital !== "all"
      ? (hospitals?.find((h) => h.id.toString() === filterHospital)?.name ?? "")
      : "All Hospitals";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header – hidden on print */}
      <div className="no-print flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Daily Report
          </h1>
          <p className="text-muted-foreground mt-1">
            View and export food donation records by date
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="flex items-center gap-2"
            onClick={handleExportCSV}
            disabled={enrichedDonations.length === 0}
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button
            className="flex items-center gap-2"
            onClick={handlePrint}
            disabled={enrichedDonations.length === 0}
          >
            <Printer className="w-4 h-4" />
            Print / Share
          </Button>
        </div>
      </div>

      {/* Filters – hidden on print */}
      <div className="no-print flex flex-wrap items-end gap-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="report-date"
            className="text-sm font-medium flex items-center gap-1.5"
          >
            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
            Date
          </Label>
          <Input
            id="report-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-44"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="report-hospital" className="text-sm font-medium">
            Hospital
          </Label>
          <Select value={filterHospital} onValueChange={setFilterHospital}>
            <SelectTrigger id="report-hospital" className="w-48">
              <SelectValue placeholder="All hospitals" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Hospitals</SelectItem>
              {hospitals?.map((h) => (
                <SelectItem key={h.id.toString()} value={h.id.toString()}>
                  {h.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ─── PRINTABLE SECTION STARTS ─── */}
      <div id="print-section" className="print-page space-y-5">
        {/* Print header – only visible on print */}
        <div className="hidden print:block mb-6">
          <div className="flex items-center justify-between border-b-2 border-foreground pb-4 mb-4">
            <div>
              <h1 className="font-display text-2xl font-bold">FoodCare</h1>
              <p className="text-sm text-muted-foreground">
                Daily Food Donation Report
              </p>
            </div>
            <div className="text-right text-sm text-muted-foreground">
              <p>Generated: {new Date().toLocaleDateString()}</p>
              <p>{selectedHospitalName}</p>
            </div>
          </div>
          <h2 className="font-display text-xl font-semibold">
            {formattedDate}
          </h2>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="shadow-card print:shadow-none print:border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Total Donations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 text-primary" />
                    <p className="text-2xl font-display font-bold">
                      {totals.donations}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formattedDate}
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-card print:shadow-none print:border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Recipients Served
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-chart-2" />
                    <p className="text-2xl font-display font-bold">
                      {totals.recipients}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Unique patients
                  </p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-card print:shadow-none print:border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                Hospitals Covered
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-12" />
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-chart-4" />
                    <p className="text-2xl font-display font-bold">
                      {totals.hospitals}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Facilities served
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Report details header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileBarChart2 className="w-4 h-4 text-muted-foreground" />
            <h2 className="font-display font-semibold text-base">
              Donation Records
            </h2>
            {!isLoading && (
              <Badge variant="secondary" className="text-[11px]">
                {formattedDate}
              </Badge>
            )}
          </div>
          {filterHospital !== "all" && (
            <Badge variant="outline" className="text-xs">
              <Building2 className="w-3 h-3 mr-1" />
              {selectedHospitalName}
            </Badge>
          )}
        </div>

        {/* Table */}
        <Card className="shadow-card print:shadow-none print:border overflow-hidden">
          {isLoading ? (
            <CardContent className="pt-4 space-y-2">
              {["s1", "s2", "s3", "s4", "s5"].map((key) => (
                <Skeleton key={key} className="h-12 w-full" />
              ))}
            </CardContent>
          ) : enrichedDonations.length === 0 ? (
            <CardContent className="py-16 text-center">
              <FileBarChart2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="font-medium text-muted-foreground">
                No donations recorded
              </p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                No donations found for{" "}
                {filterHospital !== "all" ? `${selectedHospitalName} on ` : ""}
                {formattedDate}
              </p>
            </CardContent>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    {[
                      "#",
                      "Phone Number",
                      "Hospital",
                      "Food Item",
                      "Quantity",
                      "Donor",
                    ].map((col) => (
                      <TableHead
                        key={col}
                        className="font-medium text-xs uppercase tracking-wide text-muted-foreground whitespace-nowrap"
                      >
                        {col}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrichedDonations.map((donation, idx) => (
                    <TableRow
                      key={donation.id.toString()}
                      className="hover:bg-muted/20 transition-colors text-sm"
                    >
                      <TableCell className="text-muted-foreground text-xs font-mono">
                        {idx + 1}
                      </TableCell>
                      <TableCell className="text-muted-foreground font-mono text-xs">
                        {donation.phoneNumber}
                      </TableCell>
                      <TableCell>
                        <span className="text-xs">{donation.hospitalName}</span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {donation.foodItem}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="text-[11px] font-normal"
                        >
                          {donation.quantity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {donation.donorName}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>

        {/* Print footer */}
        <div className="hidden print:block mt-6 pt-4 border-t text-xs text-muted-foreground flex items-center justify-between">
          <span>FoodCare Hospital Food Donation Tracker</span>
          <span>
            Report for {formattedDate} · {totals.donations} donations ·
            Generated {new Date().toLocaleString()}
          </span>
        </div>
      </div>
      {/* ─── PRINTABLE SECTION ENDS ─── */}

      {/* Bottom action bar (screen only) */}
      {enrichedDonations.length > 0 && (
        <div className="no-print flex items-center justify-between pt-2 border-t border-border/50">
          <p className="text-sm text-muted-foreground">
            Showing {enrichedDonations.length} donation
            {enrichedDonations.length !== 1 ? "s" : ""}
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Export or print to share this report</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      )}
    </div>
  );
}
