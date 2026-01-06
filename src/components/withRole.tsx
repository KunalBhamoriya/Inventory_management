"use client";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const withRole = (WrappedComponent: any, allowedRoles: string[]) => {
    return (props: any) => {
        const { user, role, loading } = useAuth();
        const router = useRouter();

        useEffect(() => {
            // Redirect if not logged in
            if (!loading && !user) {
                router.push("/login");
                return;
            }

            // Redirect if role is not allowed
            if (!loading && user && role && !allowedRoles.includes(role)) {
                router.push("/dashboard"); // Redirect to dashboard if unauthorized
            }
        }, [user, role, loading, router]);

        if (loading) {
            return (
                <div className="flex h-screen items-center justify-center">
                    <p>Loading...</p>
                </div>
            );
        }

        // Checking specifically for permission
        if (!user || (role && !allowedRoles.includes(role))) {
            return null;
        }

        return <WrappedComponent {...props} />;
    };
};

export default withRole;
