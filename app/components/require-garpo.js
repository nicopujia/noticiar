"use client"
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { checkGarpo } from "../lib/utils";

export default function RequireGarpo({ children }) {
    const router = useRouter();

    useEffect(() => {
        if (!checkGarpo()) {
            router.push("/preferences");
        }
    }, []);

    return children;
}