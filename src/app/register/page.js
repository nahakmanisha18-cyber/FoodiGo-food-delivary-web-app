import { Suspense } from "react";
import { redirectAuthenticatedUserToDashboard } from "@/lib/redirectAdminUser";
import Register from "@/Components/page/Register/Register";

export default function RegisterPage() {
    return (
        <Suspense fallback={<main aria-busy="true">Loading...</main>}>
            <RegisterPageContent />
        </Suspense>
    );
}

async function RegisterPageContent() {
    await redirectAuthenticatedUserToDashboard();
    return <Register />;
}