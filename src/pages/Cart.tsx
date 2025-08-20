import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Cart.css";

const Cart = () => {
  const {
    items,
    totalItems,
    totalPrice,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const [isClearing, setIsClearing] = useState(false);

  // Formatear precio en CLP
  const formatPrice = (price: number) => {
    return price.toLocaleString("es-CL", {
      style: "currency",
      currency: "CLP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  // Manejar cambio de cantidad
  const handleQuantityChange = (
    itemId: number,
    newQuantity: number,
    maxStock: number
  ) => {
    if (newQuantity < 1) {
      removeItem(itemId);
    } else if (newQuantity <= maxStock) {
      updateQuantity(itemId, newQuantity);
    }
  };

  // Manejar limpiar carrito
  const handleClearCart = async () => {
    setIsClearing(true);

    // Simulamos un pequeño delay para mejorar UX
    setTimeout(() => {
      clearCart();
      setIsClearing(false);
    }, 500);
  };

  // Carrito vacío
  if (items.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="page-header">
            <h1 className="page-title h2">Carrito de Compras</h1>
          </div>

          <div className="empty-cart">
            <div className="empty-cart-content">
              <span className="material-icons empty-cart-icon">
                shopping_cart
              </span>
              <h2 className="h2">Tu carrito está vacío</h2>
              <p className="p1">
                ¡Descubre nuestros productos y encuentra lo que necesitas!
              </p>
              <Link to="/" className="btn btn-primary cta1">
                <span className="material-icons">store</span>
                Ver catálogo
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        {/* Header del carrito */}
        <div className="page-header">
          <div className="page-info">
            <h1 className="page-title h2">Carrito de Compras</h1>
            <p className="page-subtitle p1">
              {totalItems} {totalItems === 1 ? "producto" : "productos"} en tu
              carrito
            </p>
          </div>

          <div className="cart-actions-header">
            <button
              className="btn btn-outline cta1"
              onClick={handleClearCart}
              disabled={isClearing}
            >
              <span className="material-icons">clear_all</span>
              {isClearing ? "Limpiando..." : "Vaciar carrito"}
            </button>
          </div>
        </div>

        <div className="cart-content">
          {/* Lista de productos */}
          <div className="cart-items">
            <div className="cart-items-header">
              <h3 className="p1-medium">Productos seleccionados</h3>
            </div>

            <div className="cart-items-list">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.selectedColor}-${item.selectedSize}`}
                  className="cart-item"
                >
                  <div className="cart-item-image">
                    <div className="image-placeholder">
                      <span className="material-icons">image</span>
                    </div>
                  </div>

                  <div className="cart-item-info">
                    <Link
                      to={`/product/${item.id}`}
                      className="cart-item-name p1-medium"
                    >
                      {item.name}
                    </Link>
                    <div className="cart-item-details">
                      <span className="cart-item-sku l1">SKU: {item.sku}</span>
                      {item.selectedColor && (
                        <span className="cart-item-option l1">
                          Color: {item.selectedColor}
                        </span>
                      )}
                      {item.selectedSize && (
                        <span className="cart-item-option l1">
                          Talla: {item.selectedSize}
                        </span>
                      )}
                    </div>

                    <div className="cart-item-stock l1">
                      Stock disponible: {item.stock} unidades
                    </div>
                  </div>

                  <div className="cart-item-quantity">
                    <label className="quantity-label l1">Cantidad</label>
                    <div className="quantity-controls">
                      <button
                        className="quantity-btn"
                        onClick={() =>
                          handleQuantityChange(
                            item.id,
                            item.quantity - 1,
                            item.stock
                          )
                        }
                      >
                        <span className="material-icons">remove</span>
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) =>
                          handleQuantityChange(
                            item.id,
                            parseInt(e.target.value) || 1,
                            item.stock
                          )
                        }
                        className="quantity-input p1"
                        min="1"
                        max={item.stock}
                      />
                      <button
                        className="quantity-btn"
                        onClick={() =>
                          handleQuantityChange(
                            item.id,
                            item.quantity + 1,
                            item.stock
                          )
                        }
                        disabled={item.quantity >= item.stock}
                      >
                        <span className="material-icons">add</span>
                      </button>
                    </div>
                    {item.quantity >= item.stock && (
                      <span className="stock-warning l1">
                        Cantidad máxima alcanzada
                      </span>
                    )}
                  </div>

                  <div className="cart-item-pricing">
                    <div className="item-unit-price l1">
                      {formatPrice(item.unitPrice)} c/u
                    </div>
                    <div className="item-total-price p1-medium">
                      {formatPrice(item.totalPrice)}
                    </div>
                    {item.unitPrice < item.basePrice && (
                      <div className="item-discount l1">
                        Precio especial por volumen
                      </div>
                    )}
                  </div>

                  <div className="cart-item-actions">
                    <button
                      className="remove-item-btn"
                      onClick={() => removeItem(item.id)}
                      title="Eliminar producto"
                    >
                      <span className="material-icons">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resumen del carrito */}
          <div className="cart-summary">
            <div className="cart-summary-card">
              <h3 className="summary-title p1-medium">Resumen del pedido</h3>

              <div className="summary-details">
                <div className="summary-row">
                  <span className="summary-label p1">
                    Productos ({totalItems}):
                  </span>
                  <span className="summary-value p1">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                <div className="summary-row">
                  <span className="summary-label p1">Envío:</span>
                  <span className="summary-value p1">
                    {totalPrice >= 50000 ? "Gratis" : formatPrice(5000)}
                  </span>
                </div>

                {totalPrice < 50000 && (
                  <div className="shipping-info l1">
                    Envío gratis en compras sobre {formatPrice(50000)}
                  </div>
                )}

                <div className="summary-divider"></div>

                <div className="summary-row summary-total">
                  <span className="summary-label p1-medium">Total:</span>
                  <span className="summary-value total-price h2">
                    {formatPrice(totalPrice + (totalPrice >= 50000 ? 0 : 5000))}
                  </span>
                </div>
              </div>

              <div className="summary-actions">
                <Link to="/quote" className="btn btn-primary cta1">
                  <span className="material-icons">calculate</span>
                  Solicitar cotización
                </Link>

                <Link to="/" className="btn btn-outline cta1">
                  <span className="material-icons">arrow_back</span>
                  Seguir comprando
                </Link>
              </div>

              <div className="cart-benefits">
                <div className="benefit-item">
                  <span className="material-icons">verified</span>
                  <span className="l1">Garantía de 30 días</span>
                </div>
                <div className="benefit-item">
                  <span className="material-icons">local_shipping</span>
                  <span className="l1">Envío a todo Chile</span>
                </div>
                <div className="benefit-item">
                  <span className="material-icons">support_agent</span>
                  <span className="l1">Soporte personalizado</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
