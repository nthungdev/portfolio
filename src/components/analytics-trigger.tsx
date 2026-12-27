"use client";

import { useEffect } from "react";
import { createFirebaseApp } from "@/utils/firebase";

export default function AnalyticsTrigger() {
  useEffect(() => {
    void createFirebaseApp();
  }, []);

  return <div className="hidden"></div>;
}
