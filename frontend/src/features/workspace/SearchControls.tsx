import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";

type Props = { disabled?: boolean; loading: boolean; submit: string; onCancel: () => void };

export function SearchControls({ loading, submit, onCancel, disabled }: Props) {
  const { translations: text } = useAppContext();
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button type="submit" disabled={loading || disabled} size="lg" className="h-auto min-h-11 whitespace-normal">
        {loading && <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" />}
        {loading ? text.searching : submit}
      </Button>
      {loading && <Button type="button" variant="outline" onClick={onCancel}>{text.cancel}</Button>}
    </div>
  );
}
