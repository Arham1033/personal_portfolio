"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useAdmin from "@/hooks/useAdmin";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [hasUser, setHasUser] = useState(null);
  const { isAdmin, checked } = useAdmin();

  useEffect(() => {
    setHasUser(Boolean(localStorage.getItem("user")));
  }, []);

  useEffect(() => {
    if (hasUser === null || !checked) return;

    if (!hasUser || !isAdmin) {
      router.replace("/admin");
    }
  }, [hasUser, isAdmin, checked, router]);

  if (hasUser === null || !checked || !hasUser || !isAdmin) return null;

  return children;
}
