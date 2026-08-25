import useAuthStore from "../store/useAuthStore";

// Tagalog Comment: Utility helper para i-decode ang JWT token payload nang manu-mano
const decodeJwt = (token) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload);
    } catch (error) {
        return null;
    }
};

// Tagalog Comment: Sinusuri kung lagpas na sa expiration time ang kasalukuyang authentication token ng user
export const checkTokenExpiry = () => {
    const token = useAuthStore.getState().token;

    if (!token) return;

    const decoded = decodeJwt(token);
    if (!decoded || !decoded.exp) return;

    // Tagalog Comment: Kinukumpara ang decoded expiration timestamp laban sa kasalukuyang oras
    const isExpired = decoded.exp * 1000 < Date.now();

    if (isExpired) {
        useAuthStore.getState().logout();
    }
};
