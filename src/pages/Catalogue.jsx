import { useEffect, useMemo, useState } from "react";
import { products, categories } from "../data/products";
import { useShop } from "../store/ShopContext";
import { money } from "../utils/money";
import { ProductImage, Modal, Empty } from "../components/Shared";
export default function Catalogue({ initialCategory }) {
  const { add, wishlist, toggleWishlist } = useShop();
  const [category, setCategory] = useState(initialCategory || "All");
  const [sort, setSort] = useState("featured");
  const [query, setQuery] = useState("");
  const [onlyWish, setOnlyWish] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [size, setSize] = useState(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const filtered =
    category !== "All" || query.trim() || onlyWish || sort !== "featured";
  useEffect(() => {
    setCategory(initialCategory || "All");
  }, [initialCategory]);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 250);
    return () => clearTimeout(t);
  }, []);
  const visible = useMemo(() => {
    let list = products.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (!onlyWish || wishlist.includes(p.id)) &&
        [p.name, p.brand, p.color, p.category]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    );
    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    if (sort === "discount") list.sort((a, b) => b.discount - a.discount);
    return list;
  }, [category, sort, query, onlyWish, wishlist]);
  function reset() {
    setCategory("All");
    setQuery("");
    setOnlyWish(false);
    setSort("featured");
  }
  function open(product) {
    setSelected(product);
    setSize(null);
    setGuideOpen(false);
  }
  return (
    <main className="catalogue page">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">THE EVERYDAY COLLECTION</div>
          <h1>
            Find your
            <br />
            next stride<span>.</span>
          </h1>
          <p>
            Good shoes. Great miles.
            <br />
            Made for wherever life takes you.
          </p>
          <a
            href="#collection"
            className="button dark"
            onClick={(e) => {
              e.preventDefault();
              document
                .getElementById("collection")
                .scrollIntoView({ behavior: "smooth" });
            }}
          >
            Explore the collection <span>↗</span>
          </a>
        </div>
      </section>
      <section id="collection" className="collection">
        <div className="section-heading">
          <div>
            <div className="eyebrow accent">FIND YOUR FIT</div>
            <h2>
              The lineup<span>.</span>
            </h2>
          </div>
          <button
            className={"wishlist-filter " + (onlyWish ? "selected" : "")}
            onClick={() => setOnlyWish((v) => !v)}
            aria-pressed={onlyWish}
          >
            ♡ Wishlist ({wishlist.length})
          </button>
        </div>
        <div className="filter-row">
          <div className="categories" aria-label="Filter by category">
            {categories.map((c) => (
              <button
                key={c}
                className={category === c ? "active" : ""}
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="catalogue-tools">
            <label className="search">
              <span aria-hidden="true">⌕</span>
              <input
                aria-label="Search sneakers"
                placeholder="Search sneakers"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label className="sort">
              <span>Sort:</span>
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="low">Price: Low to high</option>
                <option value="high">Price: High to low</option>
                <option value="discount">Biggest discount</option>
              </select>
            </label>
          </div>
        </div>
        <div className="results-row">
          <p className="results" aria-live="polite">
            {loading ? (
              "Loading collection…"
            ) : (
              <>
                {visible.length} {visible.length === 1 ? "style" : "styles"}
              </>
            )}
          </p>
          {filtered && (
            <button className="text-button" onClick={reset}>
              Clear filters
            </button>
          )}
        </div>
        {loading ? (
          <div className="product-grid" aria-busy="true">
            {Array.from({ length: 8 }, (_, i) => (
              <div className="skeleton" key={i} />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <Empty
            title="Nothing in this lane."
            description="Try a different search or clear your filters."
            action="Clear filters"
            onClick={reset}
          />
        ) : (
          <div className="product-grid">
            {visible.map((p) => (
              <article className="product-card" key={p.id}>
                <div className="product-visual">
                  <ProductImage product={p} />
                  <span className="discount-badge">−{p.discount}%</span>
                  <button
                    className={
                      "heart " + (wishlist.includes(p.id) ? "liked" : "")
                    }
                    aria-label={
                      wishlist.includes(p.id)
                        ? "Remove " + p.name + " from wishlist"
                        : "Save " + p.name + " to wishlist"
                    }
                    aria-pressed={wishlist.includes(p.id)}
                    onClick={() => toggleWishlist(p.id)}
                  >
                    {wishlist.includes(p.id) ? "♥" : "♡"}
                  </button>
                </div>
                <div className="product-info">
                  <span className="brand">{p.brand}</span>
                  <h3>{p.name}</h3>
                  <p className="product-color">{p.color}</p>
                  <div className="product-price">
                    <strong>{money(p.price)}</strong>
                    <s>{money(p.mrp)}</s>
                  </div>
                  <button className="add-button" onClick={() => open(p)}>
                    Add to bag <span>+</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      {selected && (
        <Modal title="Find your size" onClose={() => setSelected(null)}>
          <div className="variant-product">
            <ProductImage product={selected} />
            <div>
              <div className="brand">{selected.brand}</div>
              <h3>{selected.name}</h3>
              <p>{money(selected.price)}</p>
            </div>
          </div>
          <div className="size-heading">
            <p className="field-label">Select your size (UK)</p>
            <button
              className="text-button"
              aria-expanded={guideOpen}
              onClick={() => setGuideOpen((open) => !open)}
            >
              Size guide
            </button>
          </div>
          {guideOpen && (
            <div className="size-guide">
              <p>Compare with the UK size on a pair you already wear.</p>
              <table>
                <caption>Approximate size conversions</caption>
                <thead>
                  <tr>
                    <th scope="col">UK / India</th>
                    <th scope="col">EU</th>
                    <th scope="col">US</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [6, 40, 7],
                    [7, 41, 8],
                    [8, 42, 9],
                    [9, 43, 10],
                    [10, 44, 11],
                    [11, 45, 12],
                  ].map(([uk, eu, us]) => (
                    <tr key={uk}>
                      <td>{uk}</td>
                      <td>{eu}</td>
                      <td>{us}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>Fit varies by style; these conversions are a guide.</p>
            </div>
          )}
          <div className="sizes">
            {selected.sizes.map((s) => (
              <button
                className={s === size ? "selected" : ""}
                aria-pressed={s === size}
                key={s}
                onClick={() => setSize(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            className="button primary wide"
            disabled={!size}
            onClick={() => {
              add(selected.id, size);
              setSelected(null);
            }}
          >
            Add to bag <span>+</span>
          </button>
        </Modal>
      )}
    </main>
  );
}
