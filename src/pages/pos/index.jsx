import React, { useEffect, useRef, useState } from 'react'
import MainLayout from '../../layouts/MainLayout'
import axios from "axios"
import { toast } from 'react-toastify';
import { ComponentToPrint } from '../../components/ComponentToPrint';
import { BACKEND_URL } from "../../config";
import { fetchItems } from "../../services/productService";
import ReactPaginate from 'react-paginate';

function Pos() {

  const [productData, setProductData] = useState("No data");
  const [currentItems, setCurrentItems] = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [gtin, setGtin] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(20);

  const toastOptions = {
    autoClose: 400,
    pauseOnHover: true,
  }

  const fetchProducts = async () => {
    console.log("Fetching products begin...");
    setIsLoading(true);
    const pageProducts = await fetchItems(0, 20);
    setProductData(pageProducts)
    setCurrentItems(pageProducts.content);
    setPageCount(pageProducts.totalPages);
    setIsLoading(false);
    console.log("Fetching products end." + productData);
  }

  const handleKeyUp = (event) => {
    event.preventDefault();
    if (event.key === 'Enter') {
      console.log('Enter key pressed');
      setGtin(event.target.value);
      fetchProductByGtin(event);
    }
  }

  const fetchProductByGtin = async (event) => {
    console.log("Fetching product by gtin...");
    const inputValue = event.target.value;
    if (inputValue.length === 0) {
      console.log("Empty input, fetching all products...");
      fetchProducts();
      return;
    }

    setIsLoading(true);
    setProductData([]);
    const axiosConfig = { headers: { 'Content-Type': 'application/json' } };
    const result = await axios.get(BACKEND_URL + '/product/gtin/' + inputValue, axiosConfig);
    setProductData(await result.data);
    console.log("Fetched product by gtin:", result.data);
    console.log(result);
    setCurrentItems(await result.data.content);
    setPageCount(await result.data.totalPages);
    setIsLoading(false);
    console.log("event.target.value: " + event.target.value);
  };

  const addProductToCart = async (product) => {
    console.log("Adding product to cart...", product);
    // check if the adding product exist
    let findProductInCart = await cart.find(i => {
      return i.id === product.id
    });

    if (findProductInCart) {
      let newCart = [];
      let newItem;

      cart.forEach(cartItem => {
        if (cartItem.id === product.id) {
          newItem = {
            ...cartItem,
            quantity: cartItem.quantity + 1,
            totalAmount: cartItem.sellPrice * (cartItem.quantity + 1)
          }
          newCart.push(newItem);
        } else {
          newCart.push(cartItem);
        }
      });

      setCart(newCart);
      toast(`Added ${newItem.name} to cart`, toastOptions)

    } else {
      let addingProduct = {
        ...product,
        'quantity': 1,
        'totalAmount': product.sellPrice,
      }
      setCart([...cart, addingProduct]);
      toast(`Added ${product.description} to cart`, toastOptions)
    }

  }

  const removeProduct = async (product) => {
    const newCart = cart.filter(cartItem => cartItem.id !== product.id);
    setCart(newCart);
  }

  const handlePay = async (paymentMethod) => {
    console.log(paymentMethod);
    console.log(cart);
    //setIsLoading(true);
    const axiosConfig = { headers: { 'Content-Type': 'application/json' } };
    const result = await axios.post(BACKEND_URL + '/order', {
      cart: cart,
      totalAmount: totalAmount,
      paymentMethod: paymentMethod
    }, axiosConfig);
    //setProducts(await result.data);
    //setIsLoading(false);
    setCart([]);
    toast(`Order placed successfully!`, toastOptions)
  }

  const componentRef = useRef(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    let newTotalAmount = 0;
    cart.forEach(icart => {
      newTotalAmount = newTotalAmount + parseInt(icart.totalAmount);
    })
    setTotalAmount(newTotalAmount);
  }, [cart])


  useEffect(() => {
    console.log("Products updated:", productData);
    console.log("Products totalElements:" + productData.totalElements);
    console.log("useEffect GTIN:" + gtin);
    // precisa verificar se o produto que retornou é o mesmo GTIN que foi pesquisado
    productData.totalElements === 1 && addProductToCart(productData.content[0]);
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
    <MainLayout>
      <div className='row'>
        <div className='col-lg-7'>
          <input type="text" placeholder='gtin' name="gtin" onKeyUp={handleKeyUp} />
          <form className='mt-3'>
            <div className='input-group'>
            </div>
          </form>

          {isLoading ? 'Loading' : <div className='row'>
            {currentItems.map((product, key) =>
              <div key={key} className='col-lg-3 mb-4'>
                <div className='pos-item px-3 text-center border' onClick={() => addProductToCart(product)}>
                  <p>{product.gtin}</p>
                  <p>{product.description}</p>
                  <p>${product.sellPrice}</p>
                </div>

              </div>
            )}
          </div>}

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
        <div className='col-lg-5'>
          <div style={{ display: "none" }}>
            <ComponentToPrint cart={cart} totalAmount={totalAmount} ref={componentRef} />
          </div>
          <div className='table-responsive bg-dark'>
            <table className='table table-responsive table-dark table-hover'>
              <thead>
                <tr>
                  <td>#</td>
                  <td>Name</td>
                  <td>Price</td>
                  <td>Qty</td>
                  <td>Total</td>
                  <td>Action</td>
                </tr>
              </thead>
              <tbody>
                {cart ? cart.map((cartProduct, key) => <tr key={key}>
                  <td>{cartProduct.gtin}</td>
                  <td>{cartProduct.description}</td>
                  <td>{cartProduct.sellPrice}</td>
                  <td>{cartProduct.quantity}</td>
                  <td>{cartProduct.totalAmount}</td>
                  <td>
                    <button className='btn btn-danger btn-sm' onClick={() => removeProduct(cartProduct)}>Remove</button>
                  </td>

                </tr>)

                  : 'No Item in Cart'}
              </tbody>
            </table>
            <h2 className='px-2 text-white'>Total Amount: ${totalAmount}</h2>
          </div>

          <div className='mt-3'>
            {totalAmount !== 0 ? <div>
              <button className='btn btn-primary' onClick={() => handlePay("debit")}>
                Debit
              </button>
              <button className='btn btn-primary' onClick={() => handlePay("credit")}>
                Credit
              </button>
              <button className='btn btn-primary' onClick={() => handlePay("cash")}>
                Cash
              </button>
              <button className='btn btn-primary' onClick={() => handlePay("pix")}>
                Pix
              </button>
            </div> : 'Please add a product to the cart'

            }
          </div>


        </div>
      </div>
    </MainLayout>
  )
}

export default Pos

