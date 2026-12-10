import DeliveryAreaForm from "@/Components/Admin/DeliveryArea/DeliveryAreaForm";

export default async function EditDeliveryAreaPage({ params }) {
    const { id } = await params;
    return <DeliveryAreaForm areaId={id} />;
}
