import { useEffect, useState } from "react";
import "./styles.css";
import axios from "axios";
import { BACKEND_URL } from "../../config";
import { Message, MESSAGE_TYPE } from "../../components/message";

function formDataToJsonMapper(id, gtin, quantity) {
    let formatedData = {
        id: id,
        gtin: gtin,
        quantity: quantity
    };

    return JSON.stringify(formatedData);
}

async function formHandle(event, setMessage, setErrors) {
    event.preventDefault();
    setErrors({}); // Clear previous errors

    const submitter = event.nativeEvent.submitter.name;
    const id = event.target.id.value;
    const gtin = event.target.gtin.value;
    const quantity = event.target.quantity.value;

    const jsonData = formDataToJsonMapper(id, gtin, quantity);

    console.log("JSON Data:", jsonData);
    const axiosConfig = { headers: { 'Content-Type': 'application/json' } };

    try {
        if (submitter === "update") {
            await axios.put(BACKEND_URL + "/sale/" + id, jsonData, axiosConfig);
        } else
            if (submitter === "delete") {
                await axios.delete(BACKEND_URL + "/sale/" + id, axiosConfig);
            } else {
                await axios.post(BACKEND_URL + "/sale", jsonData, axiosConfig);
            }


        const title = "Success!";
        const message = "Sale was " + submitter + "d with success!";
        setMessage(<Message title={title} message={message} type={MESSAGE_TYPE.SUCCESS} />);

    } catch (error) {
        console.error("Error during form submission:", error);
        const title = "Fail!";
        const message = error.message;

        setMessage(<Message title={title} message={message} type={MESSAGE_TYPE.ERROR} />);
        console.log("Response:", error);
        const errorData = error.response?.data;
        console.log("Errors:", errorData);
        if (errorData) {
            setErrors(errorData); // Set field-specific errors
        } else if (errorData.message) {
            //            setGeneralError(errorData.message); // Set general error message
        }
    }

}

export default function Home() {

    const [submitMessage, setSubmitMessage] = useState("");
    const [inputValue, setInputValue] = useState('');
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [gtin, setGtin] = useState('');

    const handleQuantityChange = (event) => {
        setQuantity(event.target.value);
    }

    const handleChange = (event) => {
        console.log(event.target.value);
        setInputValue(event.target.value);
        // Call backend service here
        // callBackendService(event.target.value);
        if (inputValue === '+' || inputValue === '-') {
            console.log("Detected '" + inputValue + "', adding quantity");
            changeQuantity(inputValue);
            setGtin('');
            return;
        }
    };

    const changeQuantity = (inputValue) => {
        console.log("Adding quantity" + inputValue + " quantity:" + quantity);
        let qtd = 0;
        // Implement the logic to add quantity
        if (inputValue === '+') {
            qtd = quantity + 1;
        }
        if (inputValue === '-') {
            qtd = quantity - 1;
        }
        if (qtd < 1) {
            qtd = 1;
        }
        setQuantity(qtd);
    };

    useEffect(() => {
        console.log("useEffect triggered for inputValue:", inputValue);
        if (inputValue) { // Only fetch if there's an input value
            console.log("Input value changed:", inputValue);
            if (inputValue === '+' || inputValue === '-') {
                console.log("Detected '+', adding quantity");
                changeQuantity(inputValue);
                setGtin('');
                return;
            }
            const fetchData = async () => {
                setLoading(true);
                setErrors({});
                setSubmitMessage("");
                try {
                    //      const response = await axios.get(BACKEND_URL + "/product/gtin/" + inputValue);
                    const response = await fetch(BACKEND_URL + `/product/gtin/${inputValue}`);
                    if (!response.ok) {
                        const title = "Fail!";
                        const message = response.status + " " + response.statusText;
                        setSubmitMessage(<Message title={title} message={message} type={MESSAGE_TYPE.ERROR} />);
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const result = await response.json();
                    setData(result);
                    console.log("Fetched data:", data);
                } catch (error) {
                    setData(null);
                    console.error("Error fetching data:", error);
                } finally {
                    setLoading(false);
                }
            };

            const delayDebounceFn = setTimeout(() => {
                fetchData();
            }, 500); // Debounce the API call to avoid excessive requests

            return () => clearTimeout(delayDebounceFn); // Cleanup function for debounce
        } else {
            setData(null); // Clear data if input is empty
        }
    }, [inputValue]); // Re-run effect when inputValue changes

    return (
        <div className="home">
            <h1>Welcome to the Home Page</h1>
            <h1>Sale Page</h1>
            {submitMessage}
            <h3 className="sale-form">Add new sale:</h3>
            <form className="form-item" onSubmit={async (e) => await formHandle(e, setSubmitMessage, setErrors)} >
                <div className="div-item">
                    <label htmlFor="gtin">gtin:
                        <input type="text" name="gtin" placeholder="GTIN" value={gtin} onChange={handleChange} onKeyDown={event => {
                            if (event.key === 'Enter') {
                                handleChange(event);
                            }
                        }} /></label>
                    {errors.gtin && <p style={{ color: 'red' }}>{errors.gtin}</p>}
                    <label htmlFor="quantity">quantity:
                        <input type="number" name="quantity" placeholder="quantity" value={quantity} onChange={handleQuantityChange} /></label>
                    {errors.quantity && <p style={{ color: 'red' }}>{errors.quantity}</p>}
                    {data && <div>Description: {data.description}</div>}
                    {data && <div>Price: {data.sellPrice}</div>}
                    {loading && <div>Loading product data...</div>}
                </div>
                <input type="submit" className="sale-form-button" name="add" value="Create new item" />
            </form>
        </div>
    );
}