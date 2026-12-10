import Slider from "./Slider";
import Category from "./Category";
import Products from "./Products";
import "./UserDashboard.css";

const UserDashboard = () => {
    return (
        <>
            <div className="user-dashboard">

                <Slider />

                {/* Category Component */}
                <Category />

                {/* Product Component */}
                <Products title="Popular Dishes" />

            </div>
        </>
    )
}
export default UserDashboard;