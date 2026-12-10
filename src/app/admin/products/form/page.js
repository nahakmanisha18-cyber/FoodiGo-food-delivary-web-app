import ProductForm from "@/Components/Admin/Product/ProductForm";

export default async function ProductFormPage({ searchParams }) {
    const params = await searchParams;

    return <ProductForm productId={params?.id || null} />;
}