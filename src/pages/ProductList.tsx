import { useState } from "react";
import ProductCard from "../components/ProductCard";
import ProductFilters from "../components/ProductFilters";
import { products as allProducts, categories } from "../data/products";
import { Product } from "../types/Product";
import "./ProductList.css";

const ProductList = () => {
  const [filteredProducts, setFilteredProducts] =
    useState<Product[]>(allProducts);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSupplier, setSelectedSupplier] = useState("all"); // NUEVO
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 }); // NUEVO

  // Filter and sort products based on criteria - MEJORADO
  const filterProducts = (
    category: string,
    supplier: string,
    search: string,
    sort: string,
    range: { min: number; max: number }
  ) => {
    let filtered = [...allProducts];

    // Category filter
    if (category !== "all") {
      filtered = filtered.filter((product) => product.category === category);
    }

    // Filtro de proveedor - NUEVO
    if (supplier !== "all") {
      filtered = filtered.filter((product) => product.supplier === supplier);
    }

    // Filtro de rango de precio - NUEVO
    filtered = filtered.filter(
      (product) =>
        product.basePrice >= range.min && product.basePrice <= range.max
    );

    // Search filter (case-insensitive)
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchLower) ||
          product.sku.toLowerCase().includes(searchLower) ||
          (product.description &&
            product.description.toLowerCase().includes(searchLower))
      );
    }

    // Logica de ordenamiento - MEJORADO con orden descendente de precio
    switch (sort) {
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "price":
        filtered.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case "price-desc":
        filtered.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case "stock":
        filtered.sort((a, b) => b.stock - a.stock);
        break;
      default:
        break;
    }

    setFilteredProducts(filtered);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    filterProducts(category, selectedSupplier, searchQuery, sortBy, priceRange);
  };

  // NUEVO: Filtrar por proveedor
  const handleSupplierChange = (supplier: string) => {
    setSelectedSupplier(supplier);
    filterProducts(selectedCategory, supplier, searchQuery, sortBy, priceRange);
  };

  const handleSearchChange = (search: string) => {
    setSearchQuery(search);
    filterProducts(
      selectedCategory,
      selectedSupplier,
      search,
      sortBy,
      priceRange
    );
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    filterProducts(
      selectedCategory,
      selectedSupplier,
      searchQuery,
      sort,
      priceRange
    );
  };

  // NUEVO: filtrar según rango de precio
  const handlePriceRangeChange = (range: { min: number; max: number }) => {
    setPriceRange(range);
    filterProducts(
      selectedCategory,
      selectedSupplier,
      searchQuery,
      sortBy,
      range
    );
  };

  // NUEVO: Limpíar filtros aplicados
  const handleClearFilters = () => {
    setSelectedCategory("all");
    setSelectedSupplier("all");
    setSearchQuery("");
    setPriceRange({ min: 0, max: 100000 });
    setSortBy("name");
    filterProducts("all", "all", "", "name", { min: 0, max: 100000 });
  };

  return (
    <div className="product-list-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="page-info">
            <h1 className="page-title h2">Catálogo de Productos</h1>
            <p className="page-subtitle p1">
              Descubre nuestra selección de productos promocionales premium
            </p>
          </div>

          <div className="page-stats">
            <div className="stat-item">
              <span className="stat-value p1-medium">
                {filteredProducts.length}
              </span>
              <span className="stat-label l1">productos</span>
            </div>
            <div className="stat-item">
              <span className="stat-value p1-medium">{categories.length}</span>
              <span className="stat-label l1">categorías</span>
            </div>
          </div>
        </div>

        {/* Filters - MEJORADO con nuevos props */}
        <ProductFilters
          selectedCategory={selectedCategory}
          selectedSupplier={selectedSupplier}
          searchQuery={searchQuery}
          sortBy={sortBy}
          priceRange={priceRange}
          onCategoryChange={handleCategoryChange}
          onSupplierChange={handleSupplierChange}
          onSearchChange={handleSearchChange}
          onSortChange={handleSortChange}
          onPriceRangeChange={handlePriceRangeChange}
          onClearFilters={handleClearFilters}
        />

        {/* Products Grid */}
        <div className="products-section">
          {filteredProducts.length === 0 ? (
            <div className="empty-state">
              <span className="material-icons">search_off</span>
              <h3 className="h2">No hay productos</h3>
              <p className="p1">
                No se encontraron productos que coincidan con los filtros
                aplicados.
              </p>
              <button
                className="btn btn-primary cta1"
                onClick={handleClearFilters}
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductList;
