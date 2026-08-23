import { useChatStore } from "../store/useChatStore";

import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const { selectedUser } = useChatStore();

  return (
    <div className="relative min-h-screen overflow-hidden bg-base-200">
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-secondary/20 blur-3xl" />
      </div>

      <div className="relative px-3 pb-3 pt-20 sm:px-5 sm:pt-24">
        <div className="mx-auto h-[calc(100vh-6rem)] w-full max-w-7xl overflow-hidden rounded-2xl border border-base-300/80 bg-base-100/85 shadow-2xl backdrop-blur-sm sm:h-[calc(100vh-7.5rem)]">
          <div className="flex h-full">
            <div className={`${selectedUser ? "hidden md:flex" : "flex"} w-full md:w-auto`}>
              <Sidebar />
            </div>

            <div className={`${selectedUser ? "flex" : "hidden md:flex"} flex-1`}>
              {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default HomePage;
