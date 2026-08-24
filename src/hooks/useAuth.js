import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// This hook makes the authentication context easier to use.
export function useAuth() {
const context = useContext(AuthContext);

if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
}

return context;
}
