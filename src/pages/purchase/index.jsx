import { useEffect, useState } from "react";
import "./styles.css";
import axios from "axios";
import { BACKEND_URL } from "../../config";
import { Message, MESSAGE_TYPE } from "../../components/message";

function PurchaseHandler(purshases, setSubmitMessage) {
    if (!Array.isArray(purshases)) {
        return purshases;
    }

    var i = 0;

    var content = purshases.map(function (purchaseItem) {

        return (
            <div key={i++} className="purchase-item">
                <form className="purchase-item-form" onSubmit={async (e) => await formHandle(e, setSubmitMessage)}>
                    <input type="hidden" name="id" value={purchaseItem.id} />
                    <input type="submit" className="purchase-button" name="update" value="Alterar" />
                    <input type="submit" className="purchase-button" name="delete" value="Excluir" />
                </form>
            </div>
        );
    })

    return (
        <div>
            {content}
        </div>
    )
}

function formDataToJsonMapper(id, ) {
    let formatedData = {
        id: id,
    };

    return JSON.stringify(formatedData);
}

async function formHandle(event, setMessage) {
    event.preventDefault();

    const submitter = event.nativeEvent.submitter.name;
    const id = event.target.id.value;

    const jsonData = formDataToJsonMapper(id, );

    const axiosConfig = { headers: { 'Content-Type': 'application/json' } };

    try {
        if (submitter === "update") {
            await axios.put(BACKEND_URL + "/purchase/" + id, jsonData, axiosConfig);
        } else
            if (submitter === "delete") {
                await axios.delete(BACKEND_URL + "/purchase/" + id, axiosConfig);
            } else {
                await axios.post(BACKEND_URL + "/purchase", jsonData, axiosConfig);
            }

        const title = "Success!";
        const message = "Purchase was " + submitter + "d with success!";

        setMessage(<Message title={title} message={message} type={MESSAGE_TYPE.SUCCESS} />);

    } catch (error) {

        const title = "Fail!";
        const message = error.message;

        setMessage(<Message title={title} message={message} type={MESSAGE_TYPE.ERROR} />);
    }
}

export function Purchase() {

    const [purchaseData, setPurchaseData] = useState("No data");
    const [submitMessage, setSubmitMessage] = useState("");

    useEffect(function () {
        axios.get(BACKEND_URL + "/purchase")
            .then(function (response) {
                if (response.data === "")
                    return;
                console.log(response.data);
                setPurchaseData(PurchaseHandler(response.data, setSubmitMessage));
            })
            .catch(function (error) {
                setPurchaseData("Error loading purchase data.");
            }).finally(function () {
            });
    }, []);

    return (
        <div className="purchase">
            <h1>Purchase Page</h1>
            {submitMessage}
            <form onSubmit={async (e) => await formHandle(e, setSubmitMessage)}>
                <h3 className="purchase-form">Add new purchase:</h3>
                 <input type="submit" className="purchase-form-button" name="add" value="Create new item" />
            </form>

            {purchaseData}
        </div>
    );
}