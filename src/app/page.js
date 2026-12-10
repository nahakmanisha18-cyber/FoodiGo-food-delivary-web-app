
import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import WebPage from "@/Components/page/WepPage/WebPage";

import WebLayout from "./web/layout";

import { verifyJwtToken } from "@/lib/verifyToken";

export default function Home() {
  return (
    <Suspense fallback={<main aria-busy="true">Loading...</main>}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  await connection();

  const cookieStore = await cookies();
  const token = cookieStore.get("TOKEN")?.value;

  // Guest user
  if (!token) {
    return (
      <WebLayout>
        <WebPage />
      </WebLayout>
    );
  }

  // Verify JWT
  const user = verifyJwtToken(token);

  // Invalid token
  if (!user) {
    return (
      <WebLayout>
        <WebPage />
      </WebLayout>
    );
  }

  // Admin
  if (user.role === "admin") {
    redirect("/admin");
  }

  // Normal User
  redirect("/user");
}
