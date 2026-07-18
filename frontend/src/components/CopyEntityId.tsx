import { useToast } from "../context/ToastContext";

export function CopyEntityId({ id, label = "Entity ID" }: { id: string; label?: string }) {
  const { toast } = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(id);
      toast(`${label} copied — paste in Apollo Sandbox`, "success");
    } catch {
      toast("Copy failed", "error");
    }
  };

  return (
    <button type="button" className="copy-id btn-ghost compact" onClick={() => void copy()}>
      <span className="copy-id-label">{label}</span>
      <code>{id}</code>
    </button>
  );
}
