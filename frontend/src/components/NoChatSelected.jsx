import { MessageSquare } from "lucide-react";

const NoChatSelected = () => {
  return (
    <div className="relative flex w-full flex-1 items-center justify-center overflow-hidden bg-base-100/40 p-6 sm:p-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-10 top-10 h-20 w-20 rounded-full bg-primary/10 blur-2xl" />
        <div className="absolute bottom-10 right-14 h-28 w-28 rounded-full bg-info/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-xl space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 shadow-lg shadow-primary/20 sm:h-20 sm:w-20">
          <MessageSquare className="h-8 w-8 text-primary sm:h-10 sm:w-10" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">Welcome to Chatty</h2>
          <p className="mx-auto max-w-md text-sm text-base-content/70 sm:text-base">
            Pick a conversation from the left panel to start chatting, or search someone from the
            top bar.
          </p>
        </div>

        <div className="grid gap-3 text-left sm:grid-cols-2">
          <div className="rounded-xl border border-base-300 bg-base-100/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Quick Tip</p>
            <p className="mt-2 text-sm text-base-content/70">
              New incoming users appear as pending until you save them as a contact.
            </p>
          </div>
          <div className="rounded-xl border border-base-300 bg-base-100/80 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-info">Privacy</p>
            <p className="mt-2 text-sm text-base-content/70">
              You can block unknown users directly from the chat header.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoChatSelected;
