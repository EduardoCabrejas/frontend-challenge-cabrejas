import { Link } from "react-router-dom";
import { Product } from "../types/Product";
import { useCart } from "../context/CartContext";
import { useState } from "react";
import "./ProductCard.css";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addItem, isInCart, getCartItemQuantity } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  // Handle add to cart
  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (product.stock === 0 || product.status !== "active") {
      return;
    }

    setIsAdding(true);

    // Simulamos un pequeño delay para mejorar UX
    setTimeout(() => {
      addItem(product, 1);
      setIsAdding(false);
    }, 300);
  };

  // Handle product status display - BUG FIX: Corregir estado pending
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <span className="status-badge status-active l1">Disponible</span>
        );
      case "inactive":
        return (
          <span className="status-badge status-inactive l1">No disponible</span>
        );
      case "pending":
        return (
          <span className="status-badge status-pending l1">Pendiente</span>
        );
      default:
        return null;
    }
  };

  // Format price for display - BUG FIX: Agregar formato CLP chileno
  const formatPrice = (price: number) => {
    return price.toLocaleString("es-CL", {
      style: "currency",
      currency: "CLP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  // Check stock availability
  const getStockStatus = (stock: number) => {
    if (stock === 0) {
      return <span className="stock-status out-of-stock l1">Sin stock</span>;
    } else if (stock < 10) {
      return (
        <span className="stock-status low-stock l1">Stock bajo ({stock})</span>
      );
    }
    return (
      <span className="stock-status in-stock l1">{stock} disponibles</span>
    );
  };

  // Calculate discount percentage - BUG FIX: Encontrar el mejor descuento (menor precio)
  const getDiscountPrice = () => {
    if (product.priceBreaks && product.priceBreaks.length > 1) {
      // Encontrar el priceBreak con el menor precio (mejor descuento)
      const bestDiscount = product.priceBreaks.reduce((prev, current) =>
        current.price < prev.price ? current : prev
      );
      return {
        price: bestDiscount.price,
        minQty: bestDiscount.minQty,
      };
    }
    return null;
  };

  const discountInfo = getDiscountPrice();

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} className="product-link">
        {/* Product Image */}
        <div className="product-image">
          {/* Bug: no real image handling */}
          <div className="image-placeholder">
            <span className="material-icons">image</span>
          </div>

          {/* Status Badge */}
          <div className="product-status">{getStatusBadge(product.status)}</div>
        </div>

        {/* Product Info */}
        <div className="product-info">
          <div className="product-header">
            <h3 className="product-name p1-medium">{product.name}</h3>
            <p className="product-sku l1">{product.sku}</p>
          </div>

          <div className="product-details">
            <div className="product-category">
              <span className="material-icons">category</span>
              <span className="l1">{product.category}</span>
            </div>

            {getStockStatus(product.stock)}
          </div>

          {/* Features - Bug: displays all features without limit */}
          {product.features && (
            <div className="product-features">
              {product.features.map((feature, index) => (
                <span key={index} className="feature-tag l1">
                  {feature}
                </span>
              ))}
            </div>
          )}

          {/* Colors */}
          {product.colors && product.colors.length > 0 && (
            <div className="product-colors">
              <span className="colors-label l1">
                {product.colors.length} colores:
              </span>
              <div className="colors-preview">
                {product.colors.slice(0, 3).map((color, index) => (
                  <div key={index} className="color-dot" title={color}></div>
                ))}
                {product.colors.length > 3 && (
                  <span className="more-colors l1">
                    +{product.colors.length - 3}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </Link>

      {/* Product Footer */}
      <div className="product-footer">
        <div className="price-section">
          <div className="current-price p1-medium">
            {formatPrice(product.basePrice)}
          </div>
          {discountInfo && (
            <div className="discount-info">
              <span className="discount-price l1">
                {formatPrice(discountInfo.price)}
              </span>
              <span className="discount-label l1">
                desde {discountInfo.minQty} unidades
              </span>
            </div>
          )}
        </div>

        <div className="card-actions">
          {product.status === "active" && product.stock > 0 ? (
            <button
              className={`btn ${
                isInCart(product.id) ? "btn-outline" : "btn-primary"
              } l1 add-to-cart-btn`}
              onClick={handleAddToCart}
              disabled={isAdding}
            >
              {isAdding ? (
                <>
                  <span className="material-icons spinning">sync</span>
                  Agregando...
                </>
              ) : isInCart(product.id) ? (
                <>
                  <span className="material-icons">check</span>
                  En carrito ({getCartItemQuantity(product.id)})
                </>
              ) : (
                <>
                  <span className="material-icons">add_shopping_cart</span>
                  Agregar
                </>
              )}
            </button>
          ) : (
            <button className="btn btn-disabled l1" disabled>
              <span className="material-icons">block</span>
              {product.stock === 0 ? "Sin stock" : "No disponible"}
            </button>
          )}

          <button
            className="btn btn-secondary l1"
            onClick={(e) => {
              e.preventDefault();
              alert("Función de cotización por implementar");
            }}
          >
            <span className="material-icons">calculate</span>
            Cotizar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
