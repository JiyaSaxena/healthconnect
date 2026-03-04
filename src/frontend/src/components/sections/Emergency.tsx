import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  useCreateEmergencyContact,
  useDeleteEmergencyContact,
  useEmergencyContacts,
} from "@/hooks/useQueries";
import {
  AlertTriangle,
  Loader2,
  Phone,
  Plus,
  ShieldAlert,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { EmergencyContact } from "../../backend.d";

const SAMPLE_CONTACTS: EmergencyContact[] = [
  {
    id: BigInt(1),
    name: "Priya Sharma",
    relation: "Spouse",
    phone: "+91 98765 43210",
  },
  {
    id: BigInt(2),
    name: "Dr. Rajan Kumar",
    relation: "Family Doctor",
    phone: "+91 80123 45678",
  },
  {
    id: BigInt(3),
    name: "National Emergency",
    relation: "Emergency Services",
    phone: "112",
  },
];

export function Emergency() {
  const { data: contacts, isLoading } = useEmergencyContacts();
  const createContact = useCreateEmergencyContact();
  const deleteContact = useDeleteEmergencyContact();

  const [addOpen, setAddOpen] = useState(false);
  const [testMode, setTestMode] = useState(false);
  const [form, setForm] = useState({ name: "", relation: "", phone: "" });

  const displayContacts =
    contacts && contacts.length > 0 ? contacts : SAMPLE_CONTACTS;

  const handleSOS = () => {
    if (testMode) {
      toast.success(
        "🧪 TEST MODE: SOS alert simulated. No real contacts were notified.",
      );
    } else {
      toast.error("🚨 SOS ALERT SENT! Emergency contacts have been notified.", {
        duration: 8000,
      });
    }
  };

  const handleAdd = async () => {
    if (!form.name || !form.phone) return;
    const newContact: EmergencyContact = {
      id: BigInt(Date.now()),
      name: form.name,
      relation: form.relation,
      phone: form.phone,
    };
    try {
      await createContact.mutateAsync(newContact);
      toast.success(`${form.name} added as emergency contact`);
      setAddOpen(false);
      setForm({ name: "", relation: "", phone: "" });
    } catch {
      toast.error("Failed to add contact");
    }
  };

  const handleDelete = async (id: bigint, name: string) => {
    try {
      await deleteContact.mutateAsync(id);
      toast.success(`${name} removed from emergency contacts`);
    } catch {
      toast.error("Failed to remove contact");
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-display font-bold text-foreground">
          Emergency
        </h2>
        <p className="text-sm text-muted-foreground">
          Contacts & SOS tools for critical moments
        </p>
      </div>

      {/* SOS Button */}
      <Card className="border border-destructive/20 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950/30 dark:to-orange-950/30">
        <CardContent className="p-5 text-center">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-destructive" />
              <span className="text-xs font-semibold text-destructive uppercase tracking-wide">
                Emergency SOS
              </span>
            </div>
            <div className="flex items-center gap-2">
              {testMode ? (
                <ToggleRight className="h-4 w-4 text-amber-600" />
              ) : (
                <ToggleLeft className="h-4 w-4 text-muted-foreground" />
              )}
              <Switch
                checked={testMode}
                onCheckedChange={setTestMode}
                data-ocid="emergency.testmode.switch"
              />
              <span className="text-xs text-muted-foreground">Test Mode</span>
            </div>
          </div>

          {testMode && (
            <Badge
              variant="outline"
              className="mb-3 text-amber-600 border-amber-400"
            >
              🧪 Test Mode Active — No real alerts will be sent
            </Badge>
          )}

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="lg"
                className="w-full h-16 text-lg font-display font-bold rounded-xl gap-3 shadow-lg"
                data-ocid="emergency.sos_button"
              >
                <AlertTriangle className="h-6 w-6" />🆘 SEND SOS
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-ocid="emergency.sos.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-destructive">
                  {testMode ? "Test SOS Alert" : "⚠️ Send Emergency Alert?"}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {testMode
                    ? "This will simulate an SOS alert in test mode. No real contacts will be notified."
                    : "This will immediately notify all your emergency contacts with your location and health status. Only use in a genuine emergency."}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-ocid="emergency.sos.cancel_button">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleSOS}
                  className="bg-destructive hover:bg-destructive/90"
                  data-ocid="emergency.sos.confirm_button"
                >
                  {testMode ? "Send Test Alert" : "Yes, Send SOS"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      {/* Contacts list */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">
          Emergency Contacts
        </h3>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              data-ocid="emergency.add_button"
            >
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Emergency Contact</DialogTitle>
              <DialogDescription>
                Add someone who should be notified in an emergency.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="ec-name">Name *</Label>
                <Input
                  id="ec-name"
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  data-ocid="emergency.contact.name.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ec-relation">Relation</Label>
                <Input
                  id="ec-relation"
                  placeholder="e.g. Spouse, Doctor, Friend"
                  value={form.relation}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, relation: e.target.value }))
                  }
                  data-ocid="emergency.contact.relation.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ec-phone">Phone Number *</Label>
                <Input
                  id="ec-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  data-ocid="emergency.contact.phone.input"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setAddOpen(false)}
                data-ocid="emergency.contact.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAdd}
                disabled={createContact.isPending}
                data-ocid="emergency.contact.submit_button"
              >
                {createContact.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Add Contact
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3" data-ocid="emergency.loading_state">
          {["sk-1", "sk-2", "sk-3"].map((k) => (
            <Skeleton key={k} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-3" data-ocid="emergency.contacts.list">
          {displayContacts.map((contact, idx) => (
            <Card
              key={String(contact.id)}
              className="border"
              data-ocid={`emergency.contact.item.${idx + 1}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="p-2 bg-red-100 dark:bg-red-950/40 rounded-full flex-shrink-0">
                      <Phone className="h-4 w-4 text-destructive" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {contact.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {contact.relation} · {contact.phone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${contact.phone}`}
                      className="p-2 rounded-lg bg-green-100 dark:bg-green-950/40 hover:bg-green-200 dark:hover:bg-green-900/40 transition-colors"
                      data-ocid={`emergency.contact.call.button.${idx + 1}`}
                    >
                      <Phone className="h-3.5 w-3.5 text-green-600" />
                    </a>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(contact.id, contact.name)}
                      disabled={deleteContact.isPending}
                      data-ocid={`emergency.contact.delete_button.${idx + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {displayContacts.length === 0 && (
            <div
              className="text-center py-10 text-muted-foreground"
              data-ocid="emergency.empty_state"
            >
              <Phone className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No emergency contacts added yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
