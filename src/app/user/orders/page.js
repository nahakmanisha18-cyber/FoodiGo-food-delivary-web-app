import UserOrders from "@/Components/User/Orders/UserOrders";

export default async function OrdersPage({ searchParams }) {
    const params = await searchParams;
    return <UserOrders confirmedOrderId={params?.confirmed || ""} />;
}
