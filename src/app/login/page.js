import { Suspense } from "react";
import { redirectAuthenticatedUserToDashboard } from "@/lib/redirectAdminUser";
import Login from "@/Components/page/Login/Login";

export default function LoginPage() {
    return (
        <Suspense fallback={<main aria-busy="true">Loading...</main>}>
            <LoginPageContent />
        </Suspense>
    );
}

async function LoginPageContent() {
    await redirectAuthenticatedUserToDashboard();
    return <Login />;
}
