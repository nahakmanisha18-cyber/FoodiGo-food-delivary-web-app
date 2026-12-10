import SliderForm from "@/Components/Admin/Slider/SliderForm";

const SliderFormPage = async ({ searchParams }) => {
    const params = await searchParams;

    return <SliderForm sliderId={params?.id || null} />;
}

export default SliderFormPage;