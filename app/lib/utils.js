export function cn(...classes) {
    return classes.filter(Boolean).join(" ")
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