"use client";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const withAuth = (WrappedComponent: any) => {
    return (props: any) => {
        const { user, loading } = useAuth();
        const router = useRouter();

        useEffect(() => {
            if (!loading && !user) {
                router.push("/login"); // Redirect to login if not authenticated
            }
        }, [user, loading, router]);

        if (loading) {
            return (
                <div className="flex h-screen items-center justify-center">
                    <p>Loading...</p>
                </div>
            );
        }

        if (!user) {
            return null;
        }

        return <WrappedComponent {...props} />;
    };
};

export default withAuth;
