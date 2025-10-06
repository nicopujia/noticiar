"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { checkGarpo } from "../lib/utils";

const categories = [
  "Política",
  "Economía",
  "Sociedad",
  "Ciencia",
  "Tecnología",
  "Deportes",
  "Medioambiente",
  "Cultura",
  "Internacional",
  "Conflictos",
  "Salud",
  "Seguridad",
  "Entretenimiento",
];

export default function Preferences() {
  const [selected, setSelected] = useState([]);
  const [garpo, setGarpo] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedPreferences =
      JSON.parse(localStorage.getItem("preferences")) || [];
    setSelected(storedPreferences);
    setGarpo(checkGarpo());
  }, []);

  const toggleCategory = (category) => {
    setSelected((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    );
  };

  const selectAll = () => {
    setSelected(selected.length === categories.length ? [] : categories);
  };

  const savePreferences = () => {
    localStorage.setItem("preferences", JSON.stringify(selected));
    if (checkGarpo()) {
      router.push("/");
    } else {
      window.location.href = "https://mpago.la/1okuuVz";
    }
  };

  const isAllSelected = selected.length === categories.length;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-zinc-950 dark:via-blue-950 dark:to-indigo-950 p-4 transition-colors">
      <div className="w-full max-w-2xl">
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm rounded-3xl shadow-2xl shadow-blue-200/50 dark:shadow-blue-900/30 p-8 border border-blue-100 dark:border-zinc-800">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-serif font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent mb-3">
              Noticiar
            </h1>
            <h2 className="text-slate-600 dark:text-slate-300 text-lg font-light">
              Las noticias del día{" "}
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                para vos
              </span>{" "}
              en{" "}
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                2 minutos
              </span>
              .
            </h2>
          </div>
          <div className="mb-6">
            <p className="text-slate-700 dark:text-slate-300 font-medium mb-4 text-center">
              Seleccioná tus preferencias:
            </p>
            <div className="grid grid-cols-2 gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className={`p-4 text-sm font-medium rounded-xl transition-all duration-200 transform hover:scale-105 ${
                    selected.includes(category)
                      ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-300/50 dark:shadow-blue-900/50 border-2 border-blue-400 dark:border-blue-500"
                      : "bg-white dark:bg-zinc-800 border-2 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md"
                  }`}
                >
                  {category}
                </button>
              ))}
              {/* Botón Select All */}
              <button
                onClick={selectAll}
                className={`p-4 text-sm font-medium rounded-xl transition-all duration-200 col-span-2 ${
                  isAllSelected
                    ? "bg-slate-200 dark:bg-zinc-700 text-slate-500 dark:text-slate-400 border-2 border-slate-300 dark:border-zinc-600"
                    : "bg-gradient-to-r from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-700 text-slate-700 dark:text-slate-200 border-2 border-slate-300 dark:border-zinc-600 hover:from-slate-200 hover:to-slate-300 dark:hover:from-zinc-700 dark:hover:to-zinc-600"
                }`}
              >
                {isAllSelected ? "Deseleccionar todo" : "Seleccionar todo"}
              </button>
            </div>
          </div>
          <button
            onClick={savePreferences}
            disabled={selected.length === 0}
            className={`w-full py-4 text-center rounded-xl font-bold text-lg transition-all duration-200 transform hover:scale-105 ${
              selected.length === 0
                ? "bg-slate-300 dark:bg-zinc-700 text-slate-500 dark:text-slate-500 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-500 text-white shadow-xl shadow-blue-300/50 dark:shadow-blue-900/50 hover:from-blue-700 hover:to-indigo-700 dark:hover:from-blue-600 dark:hover:to-indigo-600"
            }`}
          >
            Guardar
          </button>
          {!garpo && (
            <p className="text-center mt-4 text-sm text-slate-500 dark:text-slate-400 font-medium">
              AR$1000 / mes
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
