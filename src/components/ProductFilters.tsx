import { categories, suppliers } from "../data/products";
import "./ProductFilters.css";

interface ProductFiltersProps {
  selectedCategory: string;
  selectedSupplier: string; // NUEVO
  searchQuery: string;
  sortBy: string;
  priceRange: { min: number; max: number }; // NUEVO
  onCategoryChange: (category: string) => void;
  onSupplierChange: (supplier: string) => void; // NUEVO
  onSearchChange: (search: string) => void;
  onSortChange: (sort: string) => void;
  onPriceRangeChange: (range: { min: number; max: number }) => void; // NUEVO
  onClearFilters: () => void; // NUEVO
}

const ProductFilters = ({
  selectedCategory,
  selectedSupplier,
  searchQuery,
  sortBy,
  priceRange,
  onCategoryChange,
  onSupplierChange,
  onSearchChange,
  onSortChange,
  onPriceRangeChange,
  onClearFilters,
}: ProductFiltersProps) => {
  // Verificar primero si hay filtros activos
  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedSupplier !== "all" ||
    searchQuery !== "" ||
    priceRange.min > 0 ||
    priceRange.max < 100000;

  return (
    <div className="product-filters">
      <div className="filters-card">
        {/* Search Bar */}
        <div className="search-section">
          <div className="search-box">
            <span className="material-icons">search</span>
            <input
              type="text"
              placeholder="Buscar productos, SKU..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="search-input p1"
            />
            {searchQuery && (
              <button
                className="clear-search"
                onClick={() => onSearchChange("")}
              >
                <span className="material-icons">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <div className="clear-filters-section">
            <button className="btn btn-outline cta1" onClick={onClearFilters}>
              <span className="material-icons">clear_all</span>
              Limpiar filtros
            </button>
          </div>
        )}

        {/* Category Filters */}
        <div className="filter-section">
          <h3 className="filter-title p1-medium">Categorías</h3>
          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category.id}
                className={`category-btn ${
                  selectedCategory === category.id ? "active" : ""
                }`}
                onClick={() => onCategoryChange(category.id)}
              >
                <span className="material-icons">{category.icon}</span>
                <span className="category-name l1">{category.name}</span>
                <span className="category-count l1">({category.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filtros de proveedor - MEJORADO: Ahora son clickables */}
        <div className="filter-section">
          <h3 className="filter-title p1-medium">Proveedores</h3>
          <div className="supplier-filters">
            <button
              className={`supplier-btn ${
                selectedSupplier === "all" ? "active" : ""
              }`}
              onClick={() => onSupplierChange("all")}
            >
              <span className="supplier-name l1">Todos los proveedores</span>
            </button>
            {suppliers.map((supplier) => (
              <button
                key={supplier.id}
                className={`supplier-btn ${
                  selectedSupplier === supplier.id ? "active" : ""
                }`}
                onClick={() => onSupplierChange(supplier.id)}
              >
                <span className="supplier-name l1">{supplier.name}</span>
                <span className="supplier-count l1">({supplier.products})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filtro de Rango de Precios - NUEVO */}
        <div className="filter-section">
          <h3 className="filter-title p1-medium">Rango de precios</h3>
          <div className="price-range-filter">
            <div className="price-inputs">
              <div className="price-input-group">
                <label className="l1">Desde</label>
                <input
                  type="number"
                  value={priceRange.min}
                  onChange={(e) =>
                    onPriceRangeChange({
                      ...priceRange,
                      min: Math.max(0, parseInt(e.target.value) || 0),
                    })
                  }
                  className="price-input p1"
                  placeholder="0"
                  min="0"
                />
              </div>
              <div className="price-input-group">
                <label className="l1">Hasta</label>
                <input
                  type="number"
                  value={priceRange.max}
                  onChange={(e) =>
                    onPriceRangeChange({
                      ...priceRange,
                      max: Math.max(
                        priceRange.min,
                        parseInt(e.target.value) || 100000
                      ),
                    })
                  }
                  className="price-input p1"
                  placeholder="Sin límite"
                  min={priceRange.min}
                />
              </div>
            </div>

            {/* Precios sugeridos */}
            <div className="price-suggestions">
              <button
                className="price-suggestion-btn l1"
                onClick={() => onPriceRangeChange({ min: 0, max: 5000 })}
              >
                Hasta $5.000
              </button>
              <button
                className="price-suggestion-btn l1"
                onClick={() => onPriceRangeChange({ min: 5000, max: 15000 })}
              >
                $5.000 - $15.000
              </button>
              <button
                className="price-suggestion-btn l1"
                onClick={() => onPriceRangeChange({ min: 15000, max: 100000 })}
              >
                Más de $15.000
              </button>
            </div>
          </div>
        </div>

        {/* Sort Options */}
        <div className="filter-section">
          <h3 className="filter-title p1-medium">Ordenar por</h3>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="sort-select p1"
          >
            <option value="name">Nombre A-Z</option>
            <option value="price">Precio: Menor a Mayor</option>
            <option value="price-desc">Precio: Mayor a Menor</option>
            <option value="stock">Stock disponible</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default ProductFilters;
