import { useEffect, useState } from "react";
import "./styles.css";
import axios from "axios";
import { BACKEND_URL } from "../../config";
import { Message, MESSAGE_TYPE } from "../../components/message";

function ContactHandler(contacts, setSubmitMessage) {
    if (!Array.isArray(contacts)) {
        return contacts;
    }

    var i = 0;

    var content = contacts.map(function (contactItem) {

        return (
            <div key={i++} className="contact-item">
                <form className="contact-item-form" onSubmit={async (e) => await formHandle(e, setSubmitMessage)}>
                    <input type="hidden" name="id" value={contactItem.id} />
                    <input type="submit" className="contact-button" name="update" value="Alterar" />
                    <input type="submit" className="contact-button" name="delete" value="Excluir" />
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
            await axios.put(BACKEND_URL + "/contact/" + id, jsonData, axiosConfig);
        } else
            if (submitter === "delete") {
                await axios.delete(BACKEND_URL + "/contact/" + id, axiosConfig);
            } else {
                await axios.post(BACKEND_URL + "/contact", jsonData, axiosConfig);
            }

        const title = "Success!";
        const message = "Contact was " + submitter + "d with success!";

        setMessage(<Message title={title} message={message} type={MESSAGE_TYPE.SUCCESS} />);

    } catch (error) {

        const title = "Fail!";
        const message = error.message;

        setMessage(<Message title={title} message={message} type={MESSAGE_TYPE.ERROR} />);
    }
}

export function Contact() {

    const [contactData, setContactData] = useState("No data");
    const [submitMessage, setSubmitMessage] = useState("");

    useEffect(function () {
        axios.get(BACKEND_URL + "/contact")
            .then(function (response) {
                if (response.data === "")
                    return;
                console.log(response.data);
                setContactData(ContactHandler(response.data, setSubmitMessage));
            })
            .catch(function (error) {
                setContactData("Error loading contact data.");
            }).finally(function () {
            });
    }, []);

    return (
        <div className="contact">
            <h1>Contact Page</h1>
            {submitMessage}
            <form onSubmit={async (e) => await formHandle(e, setSubmitMessage)}>
                <h3 className="contact-form">Add new contact:</h3>
                 <input type="submit" className="contact-form-button" name="add" value="Create new item" />
            </form>

            {contactData}
        </div>
    );
}