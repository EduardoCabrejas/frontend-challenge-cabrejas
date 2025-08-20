import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import ProductList from "./pages/ProductList";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import QuoteForm from "./pages/QuoteForm";
import { CartProvider } from "./context/CartContext";
import "./App.css";

function App() {
  return (
    <div className="App">
      <CartProvider>
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<ProductList />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/quote" element={<QuoteForm />} />
          </Routes>
        </main>
      </CartProvider>
    </div>
  );
}

export default App;
