import { Link } from "react-router-dom";
import "./styles.css";

export default function Menu() {
    return (
        <nav className="menu">
            <Link to="/">Home</Link>
            <Link to="/product">Product</Link>
            <Link to="/pos">POS</Link>
        </nav>
    );
}