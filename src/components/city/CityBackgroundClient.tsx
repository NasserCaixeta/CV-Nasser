"use client";

import dynamic from "next/dynamic";

/** Loads three.js only in the browser: it never enters the server bundle. */
export const CityBackgroundClient = dynamic(
  () => import("./CityBackground").then((m) => m.CityBackground),
  { ssr: false },
);
