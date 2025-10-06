import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function checkGarpo() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("garpo") === "true";
  }
  return false;
}

export function setGarpo() {
  if (typeof window !== "undefined") {
    localStorage.setItem("garpo", "true");
  }
}
