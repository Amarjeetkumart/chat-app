import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    users,
  } = useChatStore();
  const { authUser } = useAuthStore();
  const messageEndRef = useRef(null);
  const sidebarUser = users.find((user) => user._id === selectedUser._id);
  const isContact =
    typeof selectedUser?.isContact === "boolean"
      ? selectedUser.isContact
      : typeof sidebarUser?.isContact === "boolean"
        ? sidebarUser.isContact
        : false;

  useEffect(() => {
    getMessages(selectedUser._id);
  }, [selectedUser._id, getMessages]);

  useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (isMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col overflow-auto bg-base-100/20">
        <ChatHeader />
        <MessageSkeleton />
        {isContact && <MessageInput />}
      </div>
    );
  }

  const latestIncoming = [...messages]
    .reverse()
    .find((message) => message.senderId === selectedUser._id);

  if (!isContact) {
    return (
      <div className="flex-1 flex flex-col overflow-auto bg-base-100/20">
        <ChatHeader />
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-lg space-y-3 rounded-2xl border border-base-300 bg-base-200/85 p-5 shadow-lg">
            <h3 className="font-semibold text-lg">Message Request</h3>
            <p className="text-sm text-base-content/70">
              {selectedUser.fullName} is not in your contacts.
            </p>
            {latestIncoming ? (
              <div className="rounded-lg bg-base-100 border border-base-300 p-3">
                <p className="text-xs text-base-content/60 mb-1">Latest message</p>
                <p className="text-sm break-words">{latestIncoming.text || "Sent an attachment"}</p>
                <p className="text-xs text-base-content/60 mt-2">
                  {formatMessageTime(latestIncoming.createdAt)}
                </p>
              </div>
            ) : (
              <p className="text-sm text-base-content/60">No message preview available yet.</p>
            )}
            <p className="text-xs text-base-content/60">
              Save contact to enable full chat and reply. Or block this user.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-auto bg-base-100/10">
      <ChatHeader />

      <div className="flex-1 overflow-y-auto p-3 space-y-4 sm:p-5">
        {messages.map((message) => (
          <div
            key={message._id}
            className={`chat ${message.senderId === authUser._id ? "chat-end" : "chat-start"}`}
            ref={messageEndRef}
          >
            <div className=" chat-image avatar">
              <div className="size-10 rounded-full border">
                <img
                  src={
                    message.senderId === authUser._id
                      ? authUser.profilePic || "/avatar.png"
                      : selectedUser.profilePic || "/avatar.png"
                  }
                  alt="profile pic"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/avatar.png";
                  }}
                />
              </div>
            </div>
            <div className="chat-header mb-1">
              <time className="text-xs opacity-50 ml-1">
                {formatMessageTime(message.createdAt)}
              </time>
            </div>
            <div className="chat-bubble flex max-w-[80vw] flex-col sm:max-w-md">
              {message.image && (
                <img
                  src={message.image}
                  alt="Attachment"
                  className="sm:max-w-[200px] rounded-md mb-2"
                />
              )}
              {message.text && <p>{message.text}</p>}
            </div>
          </div>
        ))}
      </div>

      <MessageInput />
    </div>
  );
};
export default ChatContainer;
