import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { CalendarDays, ShieldBan, ShieldCheck, UserPlus } from "lucide-react";
import { useChatStore } from "../store/useChatStore";

const UserPublicProfilePage = () => {
  const { id } = useParams();
  const {
    selectedProfile,
    isProfileLoading,
    getUserProfile,
    clearSelectedProfile,
    addContact,
    blockUser,
    unblockUser,
  } = useChatStore();

  useEffect(() => {
    if (!id) return;
    getUserProfile(id);

    return () => clearSelectedProfile();
  }, [id, getUserProfile, clearSelectedProfile]);

  if (isProfileLoading) {
    return (
      <div className="h-screen pt-20 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (!selectedProfile) {
    return (
      <div className="h-screen pt-20 flex items-center justify-center text-base-content/70">
        Profile not available
      </div>
    );
  }

  const memberSince = selectedProfile?.createdAt
    ? new Date(selectedProfile.createdAt).toLocaleDateString()
    : "Not available";

  return (
    <div className="h-screen pt-20">
      <div className="max-w-2xl mx-auto p-4 py-8">
        <div className="bg-base-300 rounded-xl p-6 space-y-8">
          <div className="text-center">
            <h1 className="text-2xl font-semibold">User Profile</h1>
            <p className="mt-2">Privacy-safe profile information</p>
          </div>

          <div className="flex flex-col items-center gap-4">
            <img
              src={selectedProfile.profilePic || "/avatar.png"}
              alt={selectedProfile.fullName}
              className="size-32 rounded-full object-cover border-4"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/avatar.png";
              }}
            />
            <h2 className="text-xl font-semibold">{selectedProfile.fullName}</h2>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {!selectedProfile.isContact && (
              <button
                className="btn btn-sm"
                onClick={async () => {
                  await addContact(selectedProfile._id);
                  await getUserProfile(selectedProfile._id);
                }}
              >
                <UserPlus className="size-4" /> Save Contact
              </button>
            )}
            {!selectedProfile.isBlocked ? (
              <button
                className="btn btn-sm btn-error"
                onClick={async () => {
                  await blockUser(selectedProfile._id);
                  await getUserProfile(selectedProfile._id);
                }}
              >
                <ShieldBan className="size-4" /> Block
              </button>
            ) : (
              <button
                className="btn btn-sm"
                onClick={async () => {
                  await unblockUser(selectedProfile._id);
                  await getUserProfile(selectedProfile._id);
                }}
              >
                <ShieldCheck className="size-4" /> Unblock
              </button>
            )}
          </div>

          <div className="mt-6 bg-base-200 rounded-xl p-6">
            <h2 className="text-lg font-medium mb-4">Account Information</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-zinc-700">
                <span className="flex items-center gap-2">
                  <CalendarDays className="size-4" /> Member Since
                </span>
                <span>{memberSince}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span>Account Status</span>
                <span className="text-green-500">{selectedProfile.accountStatus || "Active"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserPublicProfilePage;
