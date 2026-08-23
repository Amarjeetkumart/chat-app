import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  searchResults: [],
  selectedUser: null,
  selectedProfile: null,
  isUsersLoading: false,
  isMessagesLoading: false,
  isSearchingUsers: false,
  isProfileLoading: false,

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      const freshUsers = res.data;
      const currentSelectedUserId = get().selectedUser?._id;
      const stillVisible = currentSelectedUserId
        ? freshUsers.some((user) => user._id === currentSelectedUserId)
        : true;

      set({
        users: freshUsers,
        selectedUser: stillVisible ? get().selectedUser : null,
        messages: stillVisible ? get().messages : [],
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load contacts");
    } finally {
      set({ isUsersLoading: false });
    }
  },

  searchUsers: async (query) => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      set({ searchResults: [] });
      return;
    }

    set({ isSearchingUsers: true });
    try {
      const res = await axiosInstance.get(`/messages/search-users?query=${encodeURIComponent(trimmedQuery)}`);
      set({ searchResults: res.data });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to search users");
    } finally {
      set({ isSearchingUsers: false });
    }
  },

  clearSearchResults: () => set({ searchResults: [] }),

  getMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      set({ messages: res.data });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser, messages } = get();
    try {
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
      set({ messages: [...messages, res.data] });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to send message");
      throw error;
    }
  },

  addContact: async (userId, query = "") => {
    try {
      await axiosInstance.post(`/messages/contacts/${userId}`);
      toast.success("Contact saved");
      await get().getUsers();
      await useAuthStore.getState().checkAuth();
      if (query.trim()) {
        await get().searchUsers(query);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save contact");
    }
  },

  removeContact: async (userId) => {
    try {
      await axiosInstance.delete(`/messages/contacts/${userId}`);
      toast.success("Contact removed");
      await get().getUsers();
      await useAuthStore.getState().checkAuth();
      if (get().selectedUser?._id === userId) {
        set({ selectedUser: null, messages: [] });
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to remove contact");
    }
  },

  blockUser: async (userId) => {
    try {
      await axiosInstance.post(`/messages/block/${userId}`);
      toast.success("User blocked");
      await get().getUsers();
      await useAuthStore.getState().checkAuth();
      set({
        messages: get().selectedUser?._id === userId ? [] : get().messages,
        selectedUser: get().selectedUser?._id === userId ? null : get().selectedUser,
      });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to block user");
    }
  },

  unblockUser: async (userId) => {
    try {
      await axiosInstance.post(`/messages/unblock/${userId}`);
      toast.success("User unblocked");
      await useAuthStore.getState().checkAuth();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to unblock user");
    }
  },

  getUserProfile: async (userId) => {
    set({ isProfileLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/profile/${userId}`);
      set({ selectedProfile: res.data });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load profile");
      set({ selectedProfile: null });
    } finally {
      set({ isProfileLoading: false });
    }
  },

  clearSelectedProfile: () => set({ selectedProfile: null }),

  subscribeToMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.off("newMessage");

    socket.on("newMessage", (newMessage) => {
      const selectedUser = get().selectedUser;
      const isMessageSentFromSelectedUser = selectedUser && newMessage.senderId === selectedUser._id;

      if (isMessageSentFromSelectedUser) {
        set({
          messages: [...get().messages, newMessage],
        });
      }

      // Always refresh users so unknown senders appear in sidebar as pending.
      get().getUsers();
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    socket.off("newMessage");
  },

  setSelectedUser: (selectedUser) => set({ selectedUser }),
}));
