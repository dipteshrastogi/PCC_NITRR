import { create } from "zustand";
import { axiosInstance } from "../utils/axios"; // Assuming this path is correct
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore"; // Import the auth store

export const useNotificationStore = create((set, get) => ({
    /**
     * STATE
     */
    notifications: [],
    isSendingAction: false,

    /**
     * ACTION
     * Subscribes to the 'newNotification' event using the socket from useAuthStore.
     */
    subscribeToNotifications: () => {
        // Directly get the socket from the auth store's state
        const socket = useAuthStore.getState().socket;
        if (!socket) {
            console.warn("Socket not initialized in auth store. Cannot subscribe to notifications.");
            return;
        }
        console.log("Hola");

        socket.on("newNotification", (newNotification) => {
            console.log("Received new notification:", newNotification);
            set((state) => ({
                notifications: [newNotification, ...state.notifications],
            }));
            console.log("Hehe, received notification");
            console.log(get().notifications);
            toast.success("You have a new notification!");
        });
    },

    /**
     * ACTION
     * Sends a POST request to the wearable action endpoint.
     * @param {object} actionData - The payload to send, e.g., { action: 'dismiss', notificationId: '123' }.
     */
    sendWearableAction: async (actionData) => {
        set({ isSendingAction: true });
        try {
            const response = await axiosInstance.post("/notification/wearableAction", actionData);
            console.log("Wearable action sent successfully:", response.data);
            toast.success("Action confirmed!");
        } catch (error) {
            const errorMessage = error.response?.data?.message || "Failed to send action.";
            console.error("Error sending wearable action:", error);
            toast.error(errorMessage);
        } finally {
            set({ isSendingAction: false });
        }
    },

    /**
     * UTILITY
     * Removes the 'newNotification' event listener from the socket.
     */
    unsubscribeFromNotifications: () => {
        const socket = useAuthStore.getState().socket;
        if (socket) {
            socket.off("newNotification");
        }
    },
    
    /**
     * UTILITY
     * Clears all notifications from the state.
     */
    clearNotifications: () => {
        set({ notifications: [] });
    },
}));