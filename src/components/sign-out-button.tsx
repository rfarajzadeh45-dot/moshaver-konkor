import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function SignOutButton({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <Button variant="ghost" size={compact ? "icon" : "default"} className={className} aria-label="خروج از حساب" title="خروج از حساب" onClick={() => void signOut()}>
      <LogOut />{!compact && "خروج از حساب"}
    </Button>
  );
}
