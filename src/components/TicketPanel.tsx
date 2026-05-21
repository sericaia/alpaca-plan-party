import { useState } from "react";
import { Ticket } from "@/lib/websocket";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExternalLink, Plus, Trash2, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface TicketPanelProps {
  tickets: Ticket[];
  currentIndex: number;
  isHost: boolean;
  onAddTicket: (title: string, link: string) => void;
  onImportTickets: (tickets: { title: string; link: string }[]) => void;
  onRemoveTicket: (ticketId: string) => void;
  onSelectTicket: (index: number) => void;
}

export function TicketPanel({ tickets, currentIndex, isHost, onAddTicket, onImportTickets, onRemoveTicket, onSelectTicket }: TicketPanelProps) {
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [showForm, setShowForm] = useState(false);

  const handleAdd = () => {
    if (!title.trim() && !link.trim()) return;
    onAddTicket(title, link);
    setTitle("");
    setLink("");
    setShowForm(false);
  };

  const handleTitlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    const lines = pasted.split(/\r?\n|\r/).map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 1) return;
    e.preventDefault();
    onImportTickets(
      lines.map((line) =>
        /^https?:\/\//i.test(line) ? { title: line, link: line } : { title: line, link: "" }
      )
    );
    setTitle("");
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-foreground">Tickets</h3>
        {isHost && (
          <Button variant="ghost" size="sm" onClick={() => setShowForm(!showForm)}>
            <Plus className="w-4 h-4" />
          </Button>
        )}
      </div>

      {isHost && showForm && (
        <div className="space-y-2 p-3 bg-secondary/50 rounded-lg">
          <Input
            placeholder="Ticket title — paste multiple lines to bulk import"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onPaste={handleTitlePaste}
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
