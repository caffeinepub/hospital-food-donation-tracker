import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Building2, Filter, Loader2, Phone, Plus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useCreateRecipient,
  useHospitals,
  useRecipients,
} from "../hooks/useQueries";

export function Recipients() {
  const { data: recipients, isLoading: recipientsLoading } = useRecipients();
  const { data: hospitals, isLoading: hospitalsLoading } = useHospitals();
  const createRecipient = useCreateRecipient();

  const [open, setOpen] = useState(false);
  const [filterHospital, setFilterHospital] = useState<string>("all");

  // Form state
  const [phoneNumber, setPhoneNumber] = useState("");
  const [hospitalId, setHospitalId] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim() || !hospitalId) return;

    try {
      await createRecipient.mutateAsync({
        phoneNumber: phoneNumber.trim(),
        hospitalId: BigInt(hospitalId),
      });
      toast.success("Recipient registered successfully");
      setPhoneNumber("");
      setHospitalId("");
      setOpen(false);
    } catch {
      toast.error("Failed to register recipient. Please try again.");
    }
  };

  const getHospitalName = (id: bigint) => {
    return hospitals?.find((h) => h.id === id)?.name ?? "Unknown";
  };

  const filteredRecipients =
    filterHospital === "all"
      ? (recipients ?? [])
      : (recipients ?? []).filter(
          (r) => r.hospitalId.toString() === filterHospital,
        );

  const loading = recipientsLoading || hospitalsLoading;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Recipients
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage patients receiving food donations
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Recipient
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display">
                Register New Recipient
              </DialogTitle>
              <DialogDescription>
                Add a new patient to receive food donations.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label htmlFor="recipient-phone">Phone Number</Label>
                <Input
                  id="recipient-phone"
                  type="tel"
                  placeholder="e.g., +1 555 000 1234"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  autoComplete="tel"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipient-hospital">Hospital</Label>
                <Select
                  value={hospitalId}
                  onValueChange={setHospitalId}
                  required
                >
                  <SelectTrigger id="recipient-hospital">
                    <SelectValue placeholder="Select hospital" />
                  </SelectTrigger>
                  <SelectContent>
                    {hospitals?.map((h) => (
                      <SelectItem key={h.id.toString()} value={h.id.toString()}>
                        {h.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    createRecipient.isPending ||
                    !phoneNumber.trim() ||
                    !hospitalId
                  }
                >
                  {createRecipient.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {createRecipient.isPending ? "Registering..." : "Register"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          Filter by hospital:
        </span>
        <Select value={filterHospital} onValueChange={setFilterHospital}>
          <SelectTrigger className="w-48 h-8 text-sm">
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
        {filteredRecipients.length > 0 && (
          <span className="text-sm text-muted-foreground ml-auto">
            {filteredRecipients.length} recipient
            {filteredRecipients.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Table */}
      <Card className="shadow-card overflow-hidden">
        {loading ? (
          <CardContent className="pt-4 space-y-2">
            {["s1", "s2", "s3", "s4", "s5"].map((key) => (
              <Skeleton key={key} className="h-12 w-full" />
            ))}
          </CardContent>
        ) : filteredRecipients.length === 0 ? (
          <CardContent className="py-16 text-center">
            <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="font-medium text-muted-foreground">
              No recipients found
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              {filterHospital !== "all"
                ? "No recipients at this hospital yet"
                : "Register your first recipient to get started"}
            </p>
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="font-medium text-xs uppercase tracking-wide text-muted-foreground">
                    Phone Number
                  </TableHead>
                  <TableHead className="font-medium text-xs uppercase tracking-wide text-muted-foreground">
                    Hospital
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecipients.map((recipient, idx) => (
                  <TableRow
                    key={recipient.id.toString()}
                    className="hover:bg-muted/20 transition-colors animate-fade-in"
                    style={{ animationDelay: `${idx * 30}ms` }}
                  >
                    <TableCell className="text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-muted-foreground/60" />
                        <span>{recipient.phoneNumber}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-normal">
                        <Building2 className="w-3 h-3 mr-1" />
                        {getHospitalName(recipient.hospitalId)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
