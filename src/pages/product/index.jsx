import { useEffect, useState } from "react";
import "./styles.css";
import axios from "axios";
import { BACKEND_URL } from "../../config";
import { Message, MESSAGE_TYPE } from "../../components/message";
import ReactPaginate from 'react-paginate';
import { fetchItems } from "../../services/productService";
import CurrencyInput from "react-currency-input-field";

function formDataToJsonMapper(id, code, gtin, description, ncm, buyPrice, sellPrice) {
    let formatedData = {
        id: id,
        code: code,
        gtin: gtin,
        description: description,
        ncm: ncm,
        buyPrice: buyPrice,
        sellPrice: sellPrice
    };

    return JSON.stringify(formatedData);
}

async function formHandle(event, setMessage) {
    event.preventDefault();

    const submitter = event.nativeEvent.submitter.name;
    const id = event.target.id.value;
    const code = event.target.code.value;
    const gtin = event.target.gtin.value;
    const description = event.target.description.value;
    const ncm = event.target.ncm.value;
    const buyPrice = event.target.buyPrice.value;
    const sellPrice = event.target.sellPrice.value;

    const jsonData = formDataToJsonMapper(id, code, gtin, description, ncm, buyPrice, sellPrice);

    const axiosConfig = { headers: { 'Content-Type': 'application/json' } };

    try {
        if (submitter === "update") {
            await axios.put(BACKEND_URL + "/product/" + id, jsonData, axiosConfig);
        } else
            if (submitter === "delete") {
                await axios.delete(BACKEND_URL + "/product/" + id, axiosConfig);
            } else {
                await axios.post(BACKEND_URL + "/product", jsonData, axiosConfig);
            }

        const title = "Success!";
        const message = "Product was " + submitter + "d with success!";

        setMessage(<Message title={title} message={message} type={MESSAGE_TYPE.SUCCESS} />);

    } catch (error) {

        const title = "Fail!";
        const message = error.message;

        setMessage(<Message title={title} message={message} type={MESSAGE_TYPE.ERROR} />);
    }
}

export function Product() {

    const [productData, setProductData] = useState("No data");
    const [submitMessage, setSubmitMessage] = useState("");
    const [currentItems, setCurrentItems] = useState([]);
    const [pageCount, setPageCount] = useState(0);
    const [itemsPerPage, setItemsPerPage] = useState(5);

    function Items({ currentItems }) {
        var i = 0;
        return (
            <>
                {currentItems &&
                    currentItems.map((productItem) => (
                        <div key={i++}>
                            <div key={i++} className="product-item">
                                <form className="product-item-form" onSubmit={async (e) => await formHandle(e, setSubmitMessage)}>
                                    <input type="hidden" name="id" value={productItem.id} />
                                    <input type="text" name="code" size={4} defaultValue={productItem.code} placeholder="Code" />
                                    <input type="text" name="gtin" size={12} defaultValue={productItem.gtin} placeholder="GTIN" />
                                    <input type="text" name="description" defaultValue={productItem.description} placeholder="Description" />
                                    <input type="text" name="ncm" size={8} defaultValue={productItem.ncm} placeholder="NCM" />
                                    <input type="text" name="buyPrice" size={12} defaultValue={productItem.buyPrice} placeholder="Buy price" />
                                    <input type="text" name="sellPrice" size={12} defaultValue={productItem.sellPrice} placeholder="Sell price" />
                                    <CurrencyInput
                                        name="buyPrice"
                                        defaultValue={productItem.buyPrice}
                                        intlConfig={{ locale: 'pt-BR', currency: 'BRL' }}
                                    />
                                    <CurrencyInput
                                        name="sellPrice"
                                        defaultValue={productItem.sellPrice}
                                        intlConfig={{ locale: 'pt-BR', currency: 'BRL' }}
                                    />
                                    <input type="submit" className="product-button" name="update" value="Alterar" />
                                    <input type="submit" className="product-button" name="delete" value="Excluir" />
                                </form>
                            </div>
                        </div>
                    ))}
            </>
        );
    }

    useEffect(() => {
        async function fetching() {
            const pageProducts = await fetchItems(0, itemsPerPage);
            // Fetch initial data
            setProductData(pageProducts)
            setCurrentItems(pageProducts.content);
            setPageCount(pageProducts.totalPages);
        };
        fetching();
    }, []);

    useEffect(function () {
        console.log('Product data updated:', productData);
    }, [productData]);

    // Invoke when user click to request another page.
    const handlePageClick = (event) => {
        const newOffset = (event.selected * itemsPerPage) % pageCount;
        console.log(
            `User requested page number ${event.selected}, which is offset ${newOffset}`
        );
        async function fetchPage() {
            const pageProducts = await fetchItems(event.selected, itemsPerPage);
            setCurrentItems(pageProducts.content);
        }
        fetchPage();
    };

    return (
        <div className="product">
            <h1>Product Page</h1>
            {submitMessage}
            <form onSubmit={async (e) => await formHandle(e, setSubmitMessage)}>
                <h3 className="product-form">Add new product:</h3>
                <input type="text" className="product-form" name="code" size={4} placeholder="Code" />
                <input type="text" className="product-form" name="gtin" placeholder="GTIN" />
                <input type="text" className="product-form" name="description" placeholder="Description" />
                <input type="number" className="product-form" name="ncm" placeholder="NCM" />
                <CurrencyInput
                    name="buyPrice"
                    intlConfig={{ locale: 'pt-BR', currency: 'BRL' }}
                    placeholder="Buy price"
                />
                <CurrencyInput
                    name="sellPrice"
                    intlConfig={{ locale: 'pt-BR', currency: 'BRL' }}
                    placeholder="Sell price" 
                />
                <input type="submit" className="product-form-button" name="add" value="Create new item" />
            </form>
            <h2>List of products</h2>

            <Items currentItems={currentItems} />
            <ReactPaginate
                nextLabel="next >"
                onPageChange={handlePageClick}
                pageRangeDisplayed={3}
                marginPagesDisplayed={2}
                pageCount={pageCount}
                previousLabel="< previous"
                pageClassName="page-item"
                pageLinkClassName="page-link"
                previousClassName="page-item"
                previousLinkClassName="page-link"
                nextClassName="page-item"
                nextLinkClassName="page-link"
                breakLabel="..."
                breakClassName="page-item"
                breakLinkClassName="page-link"
                containerClassName="pagination"
                activeClassName="active"
                renderOnZeroPageCount={null}
            />
        </div>
    );
}