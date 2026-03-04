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
import { Switch } from "@/components/ui/switch";
import {
  useCreateFamilyMember,
  useDeleteFamilyMember,
  useFamilyMembers,
  useUpdateFamilyMember,
} from "@/hooks/useQueries";
import { Loader2, Plus, Shield, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { FamilyMember } from "../../backend.d";

const SAMPLE_MEMBERS: FamilyMember[] = [
  {
    id: BigInt(1),
    name: "Priya Sharma",
    relation: "Spouse",
    role: "caregiver",
    sharingEnabled: true,
  },
  {
    id: BigInt(2),
    name: "Rohan Sharma",
    relation: "Son",
    role: "viewer",
    sharingEnabled: true,
  },
  {
    id: BigInt(3),
    name: "Kavita Nair",
    relation: "Mother",
    role: "viewer",
    sharingEnabled: false,
  },
];

const ROLE_COLORS: Record<string, string> = {
  caregiver: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
  viewer: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  admin:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function FamilyConnect() {
  const { data: members, isLoading } = useFamilyMembers();
  const createMember = useCreateFamilyMember();
  const updateMember = useUpdateFamilyMember();
  const deleteMember = useDeleteFamilyMember();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", relation: "", role: "viewer" });

  const displayMembers =
    members && members.length > 0 ? members : SAMPLE_MEMBERS;

  const handleAdd = async () => {
    if (!form.name || !form.relation) return;
    const newMember: FamilyMember = {
      id: BigInt(Date.now()),
      name: form.name,
      relation: form.relation,
      role: form.role,
      sharingEnabled: true,
    };
    try {
      await createMember.mutateAsync(newMember);
      toast.success(`${form.name} added to Family Connect`);
      setOpen(false);
      setForm({ name: "", relation: "", role: "viewer" });
    } catch {
      toast.error("Failed to add family member");
    }
  };

  const handleToggleSharing = async (member: FamilyMember) => {
    try {
      await updateMember.mutateAsync({
        id: member.id,
        m: { ...member, sharingEnabled: !member.sharingEnabled },
      });
      toast.success(
        `Sharing ${!member.sharingEnabled ? "enabled" : "disabled"} for ${member.name}`,
      );
    } catch {
      toast.error("Failed to update sharing settings");
    }
  };

  const handleDelete = async (id: bigint, name: string) => {
    try {
      await deleteMember.mutateAsync(id);
      toast.success(`${name} removed from Family Connect`);
    } catch {
      toast.error("Failed to remove family member");
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-bold text-foreground">
            Family Connect
          </h2>
          <p className="text-sm text-muted-foreground">
            Share health data with your loved ones
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5" data-ocid="family.add_button">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Family Member</DialogTitle>
              <DialogDescription>
                Connect a family member to share your health updates.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="family-name">Name *</Label>
                <Input
                  id="family-name"
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  data-ocid="family.name.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="family-relation">Relation *</Label>
                <Input
                  id="family-relation"
                  placeholder="e.g. Spouse, Parent, Sibling"
                  value={form.relation}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, relation: e.target.value }))
                  }
                  data-ocid="family.relation.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Select
                  value={form.role}
                  onValueChange={(v) => setForm((p) => ({ ...p, role: v }))}
                >
                  <SelectTrigger data-ocid="family.role.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viewer">Viewer (read-only)</SelectItem>
                    <SelectItem value="caregiver">
                      Caregiver (manage meds)
                    </SelectItem>
                    <SelectItem value="admin">Admin (full access)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                data-ocid="family.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAdd}
                disabled={createMember.isPending}
                data-ocid="family.submit_button"
              >
                {createMember.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Add Member
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border bg-secondary/40">
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <p className="text-xs text-muted-foreground">
              Only the health data you approve will be shared. You can disable
              sharing per person anytime.
            </p>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-3" data-ocid="family.loading_state">
          {["sk-1", "sk-2", "sk-3"].map((k) => (
            <Skeleton key={k} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {displayMembers.map((member, idx) => (
            <Card
              key={String(member.id)}
              className="border"
              data-ocid={`family.item.${idx + 1}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">
                      {getInitials(member.name)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {member.name}
                      </p>
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${ROLE_COLORS[member.role] ?? ROLE_COLORS.viewer}`}
                      >
                        {member.role}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {member.relation}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="flex flex-col items-center gap-0.5">
                      <Switch
                        checked={member.sharingEnabled}
                        onCheckedChange={() => handleToggleSharing(member)}
                        disabled={updateMember.isPending}
                        data-ocid={`family.sharing.switch.${idx + 1}`}
                      />
                      <span className="text-[10px] text-muted-foreground">
                        Share
                      </span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(member.id, member.name)}
                      disabled={deleteMember.isPending}
                      data-ocid={`family.delete_button.${idx + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {displayMembers.length === 0 && (
            <div
              className="text-center py-12 text-muted-foreground"
              data-ocid="family.empty_state"
            >
              <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No family members connected yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
