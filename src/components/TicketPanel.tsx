import { useState } from "react";
import { Ticket } from "@/lib/websocket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExternalLink, Plus, Trash2, ChevronRight, ClipboardPaste } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

function parseTicketList(text: string): { title: string; link: string }[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const mdMatch = line.match(/^-?\s*\[(.+?)]\((.+?)\)\s*$/);
      if (mdMatch) return { title: mdMatch[1], link: mdMatch[2] };
      try {
        const url = new URL(line);
        return { title: "", link: url.href };
      } catch {
        return { title: line.replace(/^-\s*/, ""), link: "" };
      }
    })
    .filter(({ title, link }) => title || link);
}

interface TicketPanelProps {
  tickets: Ticket[];
  currentIndex: number;
  isHost: boolean;
  onAddTicket: (title: string, link: string) => void;
  onAddTickets: (tickets: { title: string; link: string }[]) => void;
  onRemoveTicket: (ticketId: string) => void;
  onSelectTicket: (index: number) => void;
}

export function TicketPanel({ tickets, currentIndex, isHost, onAddTicket, onAddTickets, onRemoveTicket, onSelectTicket }: TicketPanelProps) {
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState("");

  const handleAdd = () => {
    if (!title.trim() && !link.trim()) return;
    onAddTicket(title, link);
    setTitle("");
    setLink("");
    setShowForm(false);
  };

  const handleBulkImport = () => {
    const parsed = parseTicketList(bulkText);
    if (parsed.length === 0) {
      toast.error("No tickets found. Use markdown link format: - [Title](url)");
      return;
    }
    onAddTickets(parsed);
    toast.success(`Imported ${parsed.length} ticket${parsed.length !== 1 ? "s" : ""}`);
    setBulkText("");
    setBulkMode(false);
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-foreground">Tickets</h3>
        {isHost && (
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={() => { setBulkMode(!bulkMode); setShowForm(false); }} title="Bulk import">
              <ClipboardPaste className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { setShowForm(!showForm); setBulkMode(false); }} title="Add ticket">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {isHost && bulkMode && (
        <div className="space-y-2 p-3 bg-secondary/50 rounded-lg">
          <textarea
            placeholder={"Paste ticket list, e.g.:\n- [TM-123: Title](https://linear.app/...)"}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleBulkImport} disabled={!bulkText.trim()} className="flex-1">
              Import {parseTicketList(bulkText).length || ""} Ticket{parseTicketList(bulkText).length !== 1 ? "s" : ""}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setBulkMode(false); setBulkText(""); }}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {isHost && showForm && (
        <div className="space-y-2 p-3 bg-secondary/50 rounded-lg">
          <Input
            placeholder="Ticket title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-sm"
          />
          <Input
            placeholder="Linear link (optional)"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className="text-sm"
          />
          <Button size="sm" onClick={handleAdd} disabled={!title.trim() && !link.trim()} className="w-full">
            Add Ticket
          </Button>
        </div>
      )}

      {tickets.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">No tickets yet</p>
      ) : (
        <div className="space-y-1 max-h-60 overflow-y-auto">
          {tickets.map((ticket, i) => (
            <div
              key={ticket.id}
              className={cn(
                "flex items-center gap-2 p-2 rounded-lg text-sm cursor-pointer transition-colors",
                i === currentIndex
                  ? "bg-primary/10 border border-primary/30 text-foreground"
                  : "hover:bg-secondary/50 text-muted-foreground"
              )}
              onClick={() => isHost && onSelectTicket(i)}
            >
              <ChevronRight className={cn("w-3 h-3 shrink-0", i === currentIndex ? "text-primary" : "text-transparent")} />
              <span className="truncate flex-1 font-medium">
                {ticket.title || "Untitled"}
              </span>
              {ticket.link && (
                <a href={ticket.link} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                  <ExternalLink className="w-3.5 h-3.5 text-muted-foreground hover:text-primary" />
                </a>
              )}
              {isHost && (
                <button onClick={(e) => { e.stopPropagation(); onRemoveTicket(ticket.id); }}>
                  <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
