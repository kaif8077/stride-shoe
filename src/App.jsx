import { useEffect, useState } from "react";
import { ShopProvider } from "./store/ShopContext";
import { Header, Footer, Toast } from "./components/Shared";
import Catalogue from "./pages/Catalogue";
import Bag from "./pages/Bag";
import Coupons from "./pages/Coupons";
import Checkout from "./pages/Checkout";
import Success from "./pages/Success";
const pages = {
  shop: Catalogue,
  bag: Bag,
  coupons: Coupons,
  checkout: Checkout,
  success: Success,
};
function currentRoute() {
  const [name, query] = window.location.hash.replace(/^#\/?/, "").split("?");
  return {
    page: pages[name] ? name : "shop",
    category: new URLSearchParams(query).get("category") || "All",
  };
}
function Shell() {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const onChange = () => {
      setRoute(currentRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  const Page = pages[route.page];
  useEffect(() => {
    document.title =
      {
        shop: "Sneakers",
        bag: "Your bag",
        coupons: "Offers",
        checkout: "Checkout",
        success: "Order confirmed",
      }[route.page] + " · STRIDE.";
  }, [route.page]);
  return (
    <div className="app">
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Skip to content
      </a>
      <Header page={route.page} category={route.category} />
      <div className="body" id="main-content" tabIndex={-1}>
        <Page initialCategory={route.category} />
      </div>
      <Footer />
      <Toast />
    </div>
  );
}
export default function App() {
  return (
    <ShopProvider>
      <Shell />
    </ShopProvider>
  );
}
