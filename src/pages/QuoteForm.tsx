import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./QuoteForm.css";

interface CompanyData {
  companyName: string;
  rut: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  region: string;
  giro: string;
  volume: "small" | "medium" | "large";
  paymentMethod: "cash" | "credit" | "transfer";
}

interface DiscountRule {
  minAmount: number;
  volumeDiscount: number;
  paymentDiscount: number;
}

const QuoteForm = () => {
  const { items, totalItems, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [companyData, setCompanyData] = useState<CompanyData>({
    companyName: "",
    rut: "",
    contactName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    region: "",
    giro: "",
    volume: "small",
    paymentMethod: "transfer",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [errors, setErrors] = useState<Partial<CompanyData>>({});

  // Reglas de descuento
  const discountRules: Record<string, DiscountRule> = {
    small: { minAmount: 0, volumeDiscount: 0, paymentDiscount: 2 },
    medium: { minAmount: 100000, volumeDiscount: 5, paymentDiscount: 3 },
    large: { minAmount: 500000, volumeDiscount: 12, paymentDiscount: 5 },
  };

  // Redirect si no hay items en el carrito
  useEffect(() => {
    if (items.length === 0) {
      navigate("/");
    }
  }, [items, navigate]);

  const formatPrice = (price: number) => {
    return price.toLocaleString("es-CL", {
      style: "currency",
      currency: "CLP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const formatRut = (value: string) => {
    const cleanRut = value.replace(/[^0-9kK]/g, "");
    if (cleanRut.length <= 1) return cleanRut;

    const rut = cleanRut.slice(0, -1);
    const dv = cleanRut.slice(-1);
    const formattedRut = rut.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    return `${formattedRut}-${dv}`;
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<CompanyData> = {};

    if (!companyData.companyName.trim())
      newErrors.companyName = "Nombre de empresa requerido";
    if (!companyData.rut.trim()) newErrors.rut = "RUT requerido";
    if (!companyData.contactName.trim())
      newErrors.contactName = "Nombre de contacto requerido";
    if (!companyData.email.trim()) newErrors.email = "Email requerido";
    if (!companyData.phone.trim()) newErrors.phone = "Teléfono requerido";
    if (!companyData.address.trim()) newErrors.address = "Dirección requerida";
    if (!companyData.city.trim()) newErrors.city = "Ciudad requerida";
    if (!companyData.region.trim()) newErrors.region = "Región requerida";

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (companyData.email && !emailRegex.test(companyData.email)) {
      newErrors.email = "Email inválido";
    }

    // Validar RUT (simple)
    if (companyData.rut && companyData.rut.length < 9) {
      newErrors.rut = "RUT inválido";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateDiscounts = () => {
    const rule = discountRules[companyData.volume];
    const subtotal = totalPrice;

    // Descuento por volumen
    const volumeDiscountAmount = (subtotal * rule.volumeDiscount) / 100;

    // Descuento por método de pago
    const paymentDiscountAmount =
      companyData.paymentMethod === "cash"
        ? (subtotal * rule.paymentDiscount) / 100
        : 0;

    const totalDiscounts = volumeDiscountAmount + paymentDiscountAmount;
    const finalPrice = subtotal - totalDiscounts;

    // Cálculo de envío
    const shippingCost = finalPrice >= 50000 ? 0 : 5000;
    const total = finalPrice + shippingCost;

    return {
      subtotal,
      volumeDiscountAmount,
      paymentDiscountAmount,
      totalDiscounts,
      finalPrice,
      shippingCost,
      total,
    };
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    if (name === "rut") {
      setCompanyData((prev) => ({ ...prev, [name]: formatRut(value) }));
    } else {
      setCompanyData((prev) => ({ ...prev, [name]: value }));
    }

    // Limpiar error cuando el usuario empieza a escribir
    if (errors[name as keyof CompanyData]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Simular proceso de envío
    setTimeout(() => {
      setIsSubmitting(false);
      setShowSummary(true);
    }, 2000);
  };

  const generateQuoteSummary = () => {
    const calculations = calculateDiscounts();
    const quoteDate = new Date().toLocaleDateString("es-CL");
    const validUntil = new Date(
      Date.now() + 15 * 24 * 60 * 60 * 1000
    ).toLocaleDateString("es-CL");

    return {
      quoteNumber: `COT-${Date.now()}`,
      date: quoteDate,
      validUntil,
      company: companyData,
      items,
      calculations,
      totalItems,
    };
  };

  const exportQuote = (format: "json" | "txt") => {
    const quote = generateQuoteSummary();

    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === "json") {
      content = JSON.stringify(quote, null, 2);
      filename = `cotizacion_${quote.quoteNumber}.json`;
      mimeType = "application/json";
    } else {
      content = `
COTIZACIÓN COMERCIAL
===================
Número: ${quote.quoteNumber}
Fecha: ${quote.date}
Válida hasta: ${quote.validUntil}

DATOS DE LA EMPRESA
------------------
Empresa: ${quote.company.companyName}
RUT: ${quote.company.rut}
Contacto: ${quote.company.contactName}
Email: ${quote.company.email}
Teléfono: ${quote.company.phone}
Dirección: ${quote.company.address}, ${quote.company.city}, ${
        quote.company.region
      }
Giro: ${quote.company.giro}
Volumen: ${quote.company.volume}
Método de pago: ${quote.company.paymentMethod}

PRODUCTOS COTIZADOS
------------------
${quote.items
  .map(
    (item) => `
- ${item.name} (SKU: ${item.sku})
  Cantidad: ${item.quantity}
  Precio unitario: ${formatPrice(item.unitPrice)}
  Total: ${formatPrice(item.totalPrice)}
  ${item.selectedColor ? `Color: ${item.selectedColor}` : ""}
  ${item.selectedSize ? `Talla: ${item.selectedSize}` : ""}
`
  )
  .join("")}

RESUMEN FINANCIERO
-----------------
Subtotal: ${formatPrice(quote.calculations.subtotal)}
Descuento por volumen (${
        discountRules[quote.company.volume].volumeDiscount
      }%): -${formatPrice(quote.calculations.volumeDiscountAmount)}
Descuento por pago (${
        discountRules[quote.company.volume].paymentDiscount
      }%): -${formatPrice(quote.calculations.paymentDiscountAmount)}
Total descuentos: -${formatPrice(quote.calculations.totalDiscounts)}
Subtotal con descuentos: ${formatPrice(quote.calculations.finalPrice)}
Envío: ${formatPrice(quote.calculations.shippingCost)}
TOTAL FINAL: ${formatPrice(quote.calculations.total)}

Total de productos: ${quote.totalItems}
      `.trim();
      filename = `cotizacion_${quote.quoteNumber}.txt`;
      mimeType = "text/plain";
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (items.length === 0) {
    return null;
  }

  if (showSummary) {
    const quote = generateQuoteSummary();
    const calculations = calculateDiscounts();

    return (
      <div className="quote-page">
        <div className="container">
          <div className="quote-summary">
            <div className="quote-header">
              <span className="material-icons success-icon">check_circle</span>
              <h1 className="h2">¡Cotización Generada Exitosamente!</h1>
              <p className="p1">
                Tu cotización ha sido procesada y está lista para descargar.
              </p>
            </div>

            <div className="quote-details">
              <div className="quote-info-card">
                <h3 className="p1-medium">Detalles de la Cotización</h3>
                <div className="quote-meta">
                  <div className="meta-item">
                    <span className="label l1">Número:</span>
                    <span className="value p1">{quote.quoteNumber}</span>
                  </div>
                  <div className="meta-item">
                    <span className="label l1">Fecha:</span>
                    <span className="value p1">{quote.date}</span>
                  </div>
                  <div className="meta-item">
                    <span className="label l1">Válida hasta:</span>
                    <span className="value p1">{quote.validUntil}</span>
                  </div>
                  <div className="meta-item">
                    <span className="label l1">Empresa:</span>
                    <span className="value p1">
                      {quote.company.companyName}
                    </span>
                  </div>
                </div>
              </div>

              <div className="quote-financial-summary">
                <h3 className="p1-medium">Resumen Financiero</h3>
                <div className="financial-details">
                  <div className="financial-row">
                    <span className="label p1">
                      Subtotal ({totalItems} productos):
                    </span>
                    <span className="value p1">
                      {formatPrice(calculations.subtotal)}
                    </span>
                  </div>
                  {calculations.volumeDiscountAmount > 0 && (
                    <div className="financial-row discount">
                      <span className="label p1">
                        Descuento por volumen (
                        {discountRules[companyData.volume].volumeDiscount}%):
                      </span>
                      <span className="value p1">
                        -{formatPrice(calculations.volumeDiscountAmount)}
                      </span>
                    </div>
                  )}
                  {calculations.paymentDiscountAmount > 0 && (
                    <div className="financial-row discount">
                      <span className="label p1">
                        Descuento por pago al contado:
                      </span>
                      <span className="value p1">
                        -{formatPrice(calculations.paymentDiscountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="financial-row">
                    <span className="label p1">Envío:</span>
                    <span className="value p1">
                      {formatPrice(calculations.shippingCost)}
                    </span>
                  </div>
                  <div className="financial-row total">
                    <span className="label p1-medium">Total Final:</span>
                    <span className="value total-price h2">
                      {formatPrice(calculations.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="quote-actions">
              <div className="export-actions">
                <button
                  className="btn btn-primary cta1"
                  onClick={() => exportQuote("txt")}
                >
                  <span className="material-icons">download</span>
                  Descargar TXT
                </button>
                <button
                  className="btn btn-outline cta1"
                  onClick={() => exportQuote("json")}
                >
                  <span className="material-icons">code</span>
                  Descargar JSON
                </button>
              </div>

              <div className="navigation-actions">
                <button
                  className="btn btn-outline cta1"
                  onClick={() => {
                    setShowSummary(false);
                    clearCart();
                    navigate("/");
                  }}
                >
                  <span className="material-icons">home</span>
                  Ir al catálogo
                </button>
                <button
                  className="btn btn-outline cta1"
                  onClick={() => setShowSummary(false)}
                >
                  <span className="material-icons">edit</span>
                  Editar cotización
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const calculations = calculateDiscounts();

  return (
    <div className="quote-page">
      <div className="container">
        <div className="page-header">
          <div className="page-info">
            <h1 className="page-title h2">Solicitar Cotización</h1>
            <p className="page-subtitle p1">
              Complete los datos de su empresa para generar una cotización
              personalizada
            </p>
          </div>
          <Link to="/cart" className="btn btn-outline cta1">
            <span className="material-icons">arrow_back</span>
            Volver al carrito
          </Link>
        </div>

        <div className="quote-content">
          <form onSubmit={handleSubmit} className="quote-form">
            <div className="form-section">
              <h3 className="section-title p1-medium">
                Información de la Empresa
              </h3>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label l1">
                    Nombre de la Empresa *
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={companyData.companyName}
                    onChange={handleInputChange}
                    className={`form-input p1 ${
                      errors.companyName ? "error" : ""
                    }`}
                    placeholder="Ej: Empresa Ejemplo S.A."
                  />
                  {errors.companyName && (
                    <span className="error-message l1">
                      {errors.companyName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label l1">RUT de la Empresa *</label>
                  <input
                    type="text"
                    name="rut"
                    value={companyData.rut}
                    onChange={handleInputChange}
                    className={`form-input p1 ${errors.rut ? "error" : ""}`}
                    placeholder="12.345.678-9"
                    maxLength={12}
                  />
                  {errors.rut && (
                    <span className="error-message l1">{errors.rut}</span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label l1">Nombre del Contacto *</label>
                  <input
                    type="text"
                    name="contactName"
                    value={companyData.contactName}
                    onChange={handleInputChange}
                    className={`form-input p1 ${
                      errors.contactName ? "error" : ""
                    }`}
                    placeholder="Juan Pérez"
                  />
                  {errors.contactName && (
                    <span className="error-message l1">
                      {errors.contactName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label l1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={companyData.email}
                    onChange={handleInputChange}
                    className={`form-input p1 ${errors.email ? "error" : ""}`}
                    placeholder="contacto@empresa.cl"
                  />
                  {errors.email && (
                    <span className="error-message l1">{errors.email}</span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label l1">Teléfono *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={companyData.phone}
                    onChange={handleInputChange}
                    className={`form-input p1 ${errors.phone ? "error" : ""}`}
                    placeholder="+56 9 1234 5678"
                  />
                  {errors.phone && (
                    <span className="error-message l1">{errors.phone}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label l1">Giro Comercial</label>
                  <input
                    type="text"
                    name="giro"
                    value={companyData.giro}
                    onChange={handleInputChange}
                    className="form-input p1"
                    placeholder="Ej: Comercio al por menor"
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3 className="section-title p1-medium">Dirección</h3>

              <div className="form-group">
                <label className="form-label l1">Dirección *</label>
                <input
                  type="text"
                  name="address"
                  value={companyData.address}
                  onChange={handleInputChange}
                  className={`form-input p1 ${errors.address ? "error" : ""}`}
                  placeholder="Av. Ejemplo 1234"
                />
                {errors.address && (
                  <span className="error-message l1">{errors.address}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label l1">Ciudad *</label>
                  <input
                    type="text"
                    name="city"
                    value={companyData.city}
                    onChange={handleInputChange}
                    className={`form-input p1 ${errors.city ? "error" : ""}`}
                    placeholder="Santiago"
                  />
                  {errors.city && (
                    <span className="error-message l1">{errors.city}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label l1">Región *</label>
                  <select
                    name="region"
                    value={companyData.region}
                    onChange={handleInputChange}
                    className={`form-input p1 ${errors.region ? "error" : ""}`}
                  >
                    <option value="">Seleccionar región</option>
                    <option value="Arica y Parinacota">
                      Arica y Parinacota
                    </option>
                    <option value="Tarapacá">Tarapacá</option>
                    <option value="Antofagasta">Antofagasta</option>
                    <option value="Atacama">Atacama</option>
                    <option value="Coquimbo">Coquimbo</option>
                    <option value="Valparaíso">Valparaíso</option>
                    <option value="Metropolitana">Metropolitana</option>
                    <option value="O'Higgins">O'Higgins</option>
                    <option value="Maule">Maule</option>
                    <option value="Ñuble">Ñuble</option>
                    <option value="Biobío">Biobío</option>
                    <option value="La Araucanía">La Araucanía</option>
                    <option value="Los Ríos">Los Ríos</option>
                    <option value="Los Lagos">Los Lagos</option>
                    <option value="Aysén">Aysén</option>
                    <option value="Magallanes">Magallanes</option>
                  </select>
                  {errors.region && (
                    <span className="error-message l1">{errors.region}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3 className="section-title p1-medium">
                Preferencias de Compra
              </h3>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label l1">
                    Volumen de Compra Estimado
                  </label>
                  <select
                    name="volume"
                    value={companyData.volume}
                    onChange={handleInputChange}
                    className="form-input p1"
                  >
                    <option value="small">Pequeño (Hasta $100.000)</option>
                    <option value="medium">
                      Mediano ($100.000 - $500.000)
                    </option>
                    <option value="large">Grande (Sobre $500.000)</option>
                  </select>
                  <span className="form-help l1">
                    Volumen actual:{" "}
                    {companyData.volume === "small"
                      ? "Sin descuento"
                      : companyData.volume === "medium"
                      ? "5% descuento"
                      : "12% descuento"}
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label l1">
                    Método de Pago Preferido
                  </label>
                  <select
                    name="paymentMethod"
                    value={companyData.paymentMethod}
                    onChange={handleInputChange}
                    className="form-input p1"
                  >
                    <option value="transfer">Transferencia</option>
                    <option value="cash">
                      Efectivo (2% descuento adicional)
                    </option>
                    <option value="credit">Crédito</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary cta1 submit-btn"
              disabled={isSubmitting}
            >
              <span className="material-icons">
                {isSubmitting ? "hourglass_empty" : "calculate"}
              </span>
              {isSubmitting ? "Procesando..." : "Generar Cotización"}
            </button>
          </form>

          <div className="quote-preview">
            <div className="preview-card">
              <h3 className="preview-title p1-medium">
                Preview de tu Cotización
              </h3>

              <div className="preview-content">
                <div className="preview-section">
                  <h4 className="l1">Productos ({totalItems})</h4>
                  <div className="preview-items">
                    {items.slice(0, 3).map((item) => (
                      <div
                        key={`${item.id}-${item.selectedColor}-${item.selectedSize}`}
                        className="preview-item"
                      >
                        <span className="item-name l1">{item.name}</span>
                        <span className="item-quantity l1">
                          x{item.quantity}
                        </span>
                      </div>
                    ))}
                    {items.length > 3 && (
                      <div className="preview-item">
                        <span className="l1">
                          + {items.length - 3} productos más...
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="preview-section">
                  <h4 className="l1">Cálculo de Precio</h4>
                  <div className="price-breakdown">
                    <div className="price-row">
                      <span className="l1">Subtotal:</span>
                      <span className="l1">
                        {formatPrice(calculations.subtotal)}
                      </span>
                    </div>
                    {calculations.volumeDiscountAmount > 0 && (
                      <div className="price-row discount">
                        <span className="l1">
                          Desc. volumen (
                          {discountRules[companyData.volume].volumeDiscount}%):
                        </span>
                        <span className="l1">
                          -{formatPrice(calculations.volumeDiscountAmount)}
                        </span>
                      </div>
                    )}
                    {calculations.paymentDiscountAmount > 0 && (
                      <div className="price-row discount">
                        <span className="l1">Desc. pago:</span>
                        <span className="l1">
                          -{formatPrice(calculations.paymentDiscountAmount)}
                        </span>
                      </div>
                    )}
                    <div className="price-row">
                      <span className="l1">Envío:</span>
                      <span className="l1">
                        {formatPrice(calculations.shippingCost)}
                      </span>
                    </div>
                    <div className="price-row total">
                      <span className="p1-medium">Total:</span>
                      <span className="p1-medium">
                        {formatPrice(calculations.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuoteForm;
