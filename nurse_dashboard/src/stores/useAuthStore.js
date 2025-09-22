import { create } from "zustand";
import { axiosInstance } from "../utils/axios.js";
import toast from "react-hot-toast";
import io from "socket.io-client";

const BASE_URL = "http://localhost:5000";

export const useAuthStore = create(
  (set, get) => ({
    authUser: null,
    isSigninUp: false,
    isLoggingIn: false,
    isCheckingAuth: false,
    socket: null,

    // Your actions...
    checkAuth: async (token) => {
      set({ isCheckingAuth: true });
      try {
        const res = await axiosInstance.post("/auth/check", { token });
        set({ authUser: res.data });
        console.log("checkAuth authuser: ", get().authUser);    //for check
        get().connectSocket();
      } catch (error) {
        console.log("Error in checkAuth: ", error);
        set({ authUser: null });
      } finally {
        set({ isCheckingAuth: false });
      }
    },

    signup: async (data) => {
      set({ isSigninUp: true });
      try {
        const res = await axiosInstance.post("/auth/signup", data);
        set({ authUser: res.data });
        toast.success("Account Created Successfully");
        get().connectSocket();
      } catch (error) {
        set({ authUser: null });
        toast.error(error.response.data.message);
        console.log("Error in signup: ", error);
      } finally {
        set({ isSigninUp: false });
      }
    },
    
    login: async (data) => {
      set({ isLoggingIn: true });
      try {
        const res = await axiosInstance.post("/auth/login", data);
        set({ authUser: res.data });
        console.log("Login auth user: ", get().authUser);    //for check
        toast.success("Logged in Successfully");
        get().connectSocket();
      } catch (error) {
        set({ authUser: null });
        console.log("Error in login: ", error);
        toast.error(error.response.data.message);
      } finally {
        set({ isLoggingIn: false });
      }
    },

    logout: async (navigate) => {
      try {
        await axiosInstance.post("/auth/logout");
        set({ authUser: null });
        navigate("/login");
        toast.success("Logged Out Successfully");
        get().disconnectSocket();
      } catch (error) {
        const message = error?.response?.data?.message|| error ?.message || "something went wrong";
        toast.error(message);
      }
    },

    connectSocket: async () => {
      const { authUser } = get();
      
      if (!authUser || get().socket?.connected) return;
    
      // Get the user ID safely, checking both direct and _doc paths
      const userId = authUser._id || (authUser._doc && authUser._doc._id);
      
      if (!userId) {
        console.error("Unable to find user ID in authUser object:", authUser);
        return;
      }
      
      // Important: Set autoConnect to false to prevent automatic connection
      const socket = io(BASE_URL, {
        autoConnect: false,
        query: {
          id: userId, // Use the actual user ID
        },
      });
      
      // Now manually connect
      socket.connect();
      set({ socket: socket });
      
    },

    disconnectSocket: () => {
      if (get().socket?.connected) get().socket.disconnect();
    },
  })
);