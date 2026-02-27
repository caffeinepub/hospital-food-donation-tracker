import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Building2, Loader2, MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useCreateHospital,
  useHospitals,
  useRecipients,
} from "../hooks/useQueries";

interface HospitalsProps {
  onSelectHospital: (id: bigint, name: string) => void;
}

export function Hospitals({ onSelectHospital }: HospitalsProps) {
  const { data: hospitals, isLoading } = useHospitals();
  const { data: recipients } = useRecipients();
  const createHospital = useCreateHospital();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;

    try {
      await createHospital.mutateAsync({
        name: name.trim(),
        location: location.trim(),
      });
      toast.success(`Hospital "${name}" added successfully`);
      setName("");
      setLocation("");
      setOpen(false);
    } catch {
      toast.error("Failed to add hospital. Please try again.");
    }
  };

  const getRecipientCount = (hospitalId: bigint) => {
    return recipients?.filter((r) => r.hospitalId === hospitalId).length ?? 0;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Hospitals
          </h1>
          <p className="text-muted-foreground mt-1">
            Select a hospital to manage food distribution for its patients
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Hospital
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display">
                Add New Hospital
              </DialogTitle>
              <DialogDescription>
                Register a new hospital or care facility in the system.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div className="space-y-2">
                <Label htmlFor="hospital-name">Hospital Name</Label>
                <Input
                  id="hospital-name"
                  placeholder="e.g., City General Hospital"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="organization"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hospital-location">Location / Address</Label>
                <Input
                  id="hospital-location"
                  placeholder="e.g., 123 Main St, Chicago, IL"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  autoComplete="street-address"
                />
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
                    createHospital.isPending || !name.trim() || !location.trim()
                  }
                >
                  {createHospital.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {createHospital.isPending ? "Adding..." : "Add Hospital"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Hospital grid */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {["s1", "s2", "s3", "s4", "s5", "s6"].map((key) => (
            <Card key={key} className="shadow-card">
              <CardHeader>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/2 mt-1" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !hospitals || hospitals.length === 0 ? (
        <Card className="shadow-card">
          <CardContent className="py-16 text-center">
            <Building2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="font-medium text-muted-foreground">
              No hospitals registered yet
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Add your first hospital to get started
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {hospitals.map((hospital, idx) => {
            const recipientCount = getRecipientCount(hospital.id);
            return (
              <button
                type="button"
                key={hospital.id.toString()}
                onClick={() => onSelectHospital(hospital.id, hospital.name)}
                className="text-left w-full group animate-fade-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl"
                style={{ animationDelay: `${idx * 50}ms` }}
                aria-label={`Open food distribution for ${hospital.name}`}
              >
                <Card className="shadow-card group-hover:shadow-card-hover group-hover:border-primary/40 transition-all duration-200 cursor-pointer h-full">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-primary/20 transition-colors">
                        <Building2 className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <Badge variant="secondary" className="text-[11px]">
                          {recipientCount} patient
                          {recipientCount !== 1 ? "s" : ""}
                        </Badge>
                        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150" />
                      </div>
                    </div>
                    <CardTitle className="text-base mt-2 leading-tight group-hover:text-primary transition-colors">
                      {hospital.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2">{hospital.location}</span>
                    </div>
                    <p className="text-xs text-primary/70 mt-3 font-medium group-hover:text-primary transition-colors">
                      Click to distribute food →
                    </p>
                  </CardContent>
                </Card>
              </button>
            );
          })}
        </div>
      )}

      {/* Summary */}
      {hospitals && hospitals.length > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          {hospitals.length} hospital{hospitals.length !== 1 ? "s" : ""}{" "}
          registered
        </p>
      )}
    </div>
  );
}
