import { useEffect } from "react"
import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import Catalog from "./pages/Catalog"
import Home from "./pages/Home"
import NotFound from "./pages/NotFound"
import ProductDetail from "./pages/ProductDetail"
import Simulasi from "./pages/Simulasi"
import { productBySlug } from "./data/products"
import { usePathname } from "./lib/router"

export default function App() {
  const pathname = usePathname()

  const product =
    pathname.startsWith("/produk/") ? productBySlug(pathname.replace("/produk/", "")) : undefined

  // Simulasi 3D mengisi sisa layar di bawah menu, jadi tanpa footer dan tanpa gulir.
  const layarPenuh = pathname === "/simulasi"

  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "Warna Kasih Abadi, produsen cat tembok Bogor",
      "/katalog": "Katalog warna, Warna Kasih Abadi",
      "/simulasi": "Simulasi rumah, Warna Kasih Abadi",
    }
    if (product) document.title = `${product.name} ${product.suffix}, Warna Kasih Abadi`
    else document.title = titles[pathname] ?? "Halaman tidak ditemukan, Warna Kasih Abadi"
  }, [pathname, product])

  return (
    <div className={`flex flex-col ${layarPenuh ? "h-dvh" : "min-h-dvh"}`}>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
      >
        Lewati ke konten utama
      </a>
      <Navbar />
      <div className={layarPenuh ? "relative min-h-0 flex-1" : "flex-1"}>
        {pathname === "/" && <Home />}
        {pathname === "/katalog" && <Catalog />}
        {pathname === "/simulasi" && <Simulasi />}
        {product && <ProductDetail product={product} />}
        {!product && !["/", "/katalog", "/simulasi"].includes(pathname) && (
          <NotFound path={pathname} />
        )}
      </div>
      {!layarPenuh && <Footer />}
    </div>
  )
}
