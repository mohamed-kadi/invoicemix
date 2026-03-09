import { useState } from "react";
import { registerUser, saveSession, signInUser, type SessionUser } from "@/utils/auth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AuthMode = "sign-in" | "sign-up";

type AuthDialogProps = {
  mode: AuthMode | null;
  onModeChange: (mode: AuthMode | null) => void;
  onSuccess: (user: SessionUser) => void;
};

export function AuthDialog({ mode, onModeChange, onSuccess }: AuthDialogProps) {
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const resetForm = () => {
    setAuthName("");
    setAuthEmail("");
    setAuthPassword("");
    setAuthConfirmPassword("");
    setAuthError(null);
  };

  const openAuthMode = (nextMode: AuthMode) => {
    resetForm();
    onModeChange(nextMode);
  };

  const handleClose = () => {
    resetForm();
    onModeChange(null);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);

    if (mode === "sign-in") {
      const result = signInUser(authEmail, authPassword);
      if (!result.ok) {
        setAuthError(result.error);
        return;
      }
      saveSession(result.user);
      onSuccess(result.user);
      handleClose();
      return;
    }

    if (authPassword.length < 8) {
      setAuthError("Password must be at least 8 characters long.");
      return;
    }

    if (authPassword !== authConfirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }

    const result = registerUser(authName, authEmail, authPassword);
    if (!result.ok) {
      setAuthError(result.error);
      return;
    }

    saveSession(result.user);
    onSuccess(result.user);
    handleClose();
  };

  return (
    <Dialog open={mode !== null} onOpenChange={(open) => (!open ? handleClose() : undefined)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "sign-in" ? "Sign in" : "Create account"}</DialogTitle>
          <DialogDescription>
            {mode === "sign-in"
              ? "Use your account to continue."
              : "Create your InvoiceMix account in a few seconds."}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {mode === "sign-up" && (
            <div className="space-y-2">
              <Label htmlFor="auth-name">Full name</Label>
              <Input
                id="auth-name"
                type="text"
                value={authName}
                onChange={(event) => setAuthName(event.target.value)}
                required
                placeholder="Jane Doe"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              value={authEmail}
              onChange={(event) => setAuthEmail(event.target.value)}
              required
              placeholder="you@company.com"
            />
          </div>

          <div className={mode === "sign-up" ? "grid gap-4 sm:grid-cols-2" : "space-y-2"}>
            <div className="space-y-2">
              <Label htmlFor="auth-password">Password</Label>
              <Input
                id="auth-password"
                type="password"
                value={authPassword}
                onChange={(event) => setAuthPassword(event.target.value)}
                required
                placeholder="••••••••"
              />
            </div>
            {mode === "sign-up" && (
              <div className="space-y-2">
                <Label htmlFor="auth-confirm-password">Confirm password</Label>
                <Input
                  id="auth-confirm-password"
                  type="password"
                  value={authConfirmPassword}
                  onChange={(event) => setAuthConfirmPassword(event.target.value)}
                  required
                  placeholder="••••••••"
                />
              </div>
            )}
          </div>

          {authError && (
            <Alert variant="destructive">
              <AlertDescription>{authError}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full">
            {mode === "sign-in" ? "Sign in" : "Sign up"}
          </Button>
        </form>

        <div className="flex items-center gap-2 text-sm text-slate-600">
          {mode === "sign-in" ? "No account yet?" : "Already have an account?"}{" "}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => openAuthMode(mode === "sign-in" ? "sign-up" : "sign-in")}
            className="h-auto px-1.5 py-0 font-semibold text-blue-600 hover:bg-transparent hover:text-blue-700"
          >
            {mode === "sign-in" ? "Sign up" : "Sign in"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
