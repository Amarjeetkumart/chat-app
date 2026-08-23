import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { LogOut, MessageSquare, Search, Settings, User, UserPlus } from "lucide-react";

const Navbar = () => {
  const { logout, authUser } = useAuthStore();
  const {
    searchUsers,
    searchResults,
    isSearchingUsers,
    addContact,
    clearSearchResults,
    setSelectedUser,
  } = useChatStore();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        searchUsers(query);
      } else {
        clearSearchResults();
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query, searchUsers, clearSearchResults]);

  const openProfile = (userId) => {
    navigate(`/users/${userId}`);
    setQuery("");
    clearSearchResults();
  };

  const startChat = (user) => {
    setSelectedUser(user);
    navigate("/");
    setQuery("");
    clearSearchResults();
  };

  return (
    <header
      className="fixed top-0 z-40 w-full border-b border-base-300/80 bg-base-100/75 backdrop-blur-xl"
    >
      <div className="container mx-auto h-16 px-3 sm:px-4">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center gap-4 sm:gap-8">
            <Link to="/" className="flex items-center gap-2.5 transition-all hover:opacity-80">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/15 shadow-md shadow-primary/20">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <h1 className="text-lg font-extrabold tracking-tight">Chat</h1>
            </Link>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {authUser && (
              <div className="relative hidden lg:block">
                <label className="input input-sm input-bordered flex items-center gap-2 rounded-xl bg-base-100/90">
                  <Search className="size-4 opacity-60" />
                  <input
                    type="text"
                    placeholder="Search users"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="grow"
                  />
                </label>

                {query.trim() && (
                  <div className="absolute right-0 top-11 w-80 max-h-80 overflow-y-auto rounded-lg border border-base-300 bg-base-100 shadow-xl p-2 z-50">
                    {isSearchingUsers && <p className="text-sm px-2 py-2">Searching...</p>}

                    {!isSearchingUsers && searchResults.length === 0 && (
                      <p className="text-sm px-2 py-2 text-base-content/70">No users found</p>
                    )}

                    {!isSearchingUsers &&
                      searchResults.map((user) => (
                        <div
                          key={user._id}
                          className="flex items-center justify-between gap-2 p-2 rounded-md hover:bg-base-200"
                        >
                          <button
                            onClick={() => openProfile(user._id)}
                            className="flex items-center gap-2 min-w-0"
                          >
                            <img
                              src={user.profilePic || "/avatar.png"}
                              alt={user.fullName}
                              className="size-8 rounded-full object-cover"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = "/avatar.png";
                              }}
                            />
                            <span className="truncate text-sm">{user.fullName}</span>
                          </button>

                          <div className="flex items-center gap-1">
                            {user.isContact ? (
                              <button className="btn btn-xs" onClick={() => startChat(user)}>
                                Chat
                              </button>
                            ) : (
                              <button
                                className="btn btn-xs"
                                onClick={() => addContact(user._id, query)}
                              >
                                <UserPlus className="size-3" />
                                Save
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            <Link to="/settings" className="btn btn-sm gap-2 rounded-xl">
              <Settings className="w-4 h-4" />
              <span className="hidden md:inline">Settings</span>
            </Link>

            {authUser && (
              <>
                <Link to="/profile" className="btn btn-sm gap-2 rounded-xl">
                  <User className="size-5" />
                  <span className="hidden md:inline">Profile</span>
                </Link>

                <button className="btn btn-sm gap-2 rounded-xl" onClick={logout}>
                  <LogOut className="size-4" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
export default Navbar;
