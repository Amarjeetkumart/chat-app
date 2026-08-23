import { ShieldBan, ShieldCheck, UserPlus, UserRoundMinus, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";

const ChatHeader = () => {
  const navigate = useNavigate();
  const { selectedUser, setSelectedUser, blockUser, unblockUser, addContact, removeContact, users } =
    useChatStore();
  const { onlineUsers, authUser } = useAuthStore();
  const isBlocked = (authUser?.blockedUsers || []).some(
    (userId) => userId.toString() === selectedUser._id
  );
  const sidebarUser = users.find((user) => user._id === selectedUser._id);
  const isContact =
    typeof selectedUser?.isContact === "boolean"
      ? selectedUser.isContact
      : typeof sidebarUser?.isContact === "boolean"
        ? sidebarUser.isContact
        : (authUser?.contacts || []).some((userId) => userId.toString() === selectedUser._id);

  const openProfile = () => {
    navigate(`/users/${selectedUser._id}`);
  };

  return (
    <div className="p-2.5 border-b border-base-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <button className="avatar" onClick={openProfile}>
            <div className="size-10 rounded-full relative">
              <img
                src={selectedUser.profilePic || "/avatar.png"}
                alt={selectedUser.fullName}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/avatar.png";
                }}
              />
            </div>
          </button>

          {/* User info */}
          <div>
            <h3 className="font-medium">
              {selectedUser.fullName}
              {!isContact && <span className="badge badge-info badge-sm ml-2">pending</span>}
            </h3>
            <p className="text-sm text-base-content/70">
              {onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isContact ? (
            <button className="btn btn-xs" onClick={() => addContact(selectedUser._id)}>
              <UserPlus className="size-3" /> Save Contact
            </button>
          ) : (
            <button className="btn btn-xs" onClick={() => removeContact(selectedUser._id)}>
              <UserRoundMinus className="size-3" /> Remove Contact
            </button>
          )}

          {!isBlocked ? (
            <button className="btn btn-xs btn-error" onClick={() => blockUser(selectedUser._id)}>
              <ShieldBan className="size-3" /> Block
            </button>
          ) : (
            <button className="btn btn-xs" onClick={() => unblockUser(selectedUser._id)}>
              <ShieldCheck className="size-3" /> Unblock
            </button>
          )}

          {/* Close button */}
          <button onClick={() => setSelectedUser(null)}>
            <X />
          </button>
        </div>
      </div>
    </div>
  );
};
export default ChatHeader;
