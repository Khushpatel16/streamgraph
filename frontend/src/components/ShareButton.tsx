import { useState } from "react";
import { useToast } from "../context/ToastContext";

export function ShareButton({ titleId, titleName }: { titleId: string; titleName: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}/title/${titleId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: titleName, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast("Link copied to clipboard", "success");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Couldn’t share link", "error");
    }
  };

  return (
    <button type="button" className="btn-ghost" onClick={() => void share()}>
      {copied ? "✓ Copied" : "↗ Share"}
    </button>
  );
}
