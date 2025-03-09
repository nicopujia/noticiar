"use client"
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { setGarpo } from "../lib/utils";

export default function SetFlag() {
    const router = useRouter();

    useEffect(() => {
        setGarpo();
        router.push("/");
    }, []);

    return <p>Redirecting...</p>;
}