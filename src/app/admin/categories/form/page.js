import CategoryForm from "@/Components/Admin/Category/CategoryForm";

export default async function CategoryFormPage({ searchParams }) {
    const params = await searchParams;

    return <CategoryForm categoryId={params?.id || null} />;
}