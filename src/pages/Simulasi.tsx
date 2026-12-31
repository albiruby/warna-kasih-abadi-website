import { useEffect, useRef } from "react"
import "../simulasi/simulasi.css"

async function piksel(url: string) {
  const gambar = new Image()
  gambar.src = url
  await gambar.decode()
  const kanvas = document.createElement("canvas")
  kanvas.width = gambar.width
  kanvas.height = gambar.height
  const konteks = kanvas.getContext("2d", { willReadFrequently: true })!
  konteks.drawImage(gambar, 0, 0)
  return konteks.getImageData(0, 0, gambar.width, gambar.height).data
}

// File 3D (sekitar 1,2 MB, 650 KB setelah kompresi) baru diunduh di sini, saat halaman ini dibuka.
async function siapkan() {
  const [app, cahaya] = await Promise.all([
    import("../simulasi/app.js"),
    import("../simulasi/cahaya-data.js"),
  ])
  const [peta, t] = await Promise.all([piksel(cahaya.PETA), piksel(cahaya.TITIK)])
  const titik = new Uint8Array(cahaya.JUMLAH * 2)
  for (let i = 0; i < cahaya.JUMLAH; i++) {
    titik[i * 2] = t[i * 4]
    titik[i * 2 + 1] = t[i * 4 + 1]
  }
  return { app, gambar: { peta: new Uint8Array(peta.buffer), titik } }
}

// Isi teks dan status elemen di bawah ini diatur oleh src/simulasi/app.js, bukan oleh React.
export default function Simulasi() {
  const kanvas = useRef<HTMLCanvasElement>(null)
  const petunjuk = useRef<HTMLParagraphElement>(null)
  const muat = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const batal = new AbortController()
    let berhenti: (() => void) | undefined

    siapkan()
      .then(({ app, gambar }) => {
        if (batal.signal.aborted) return
        berhenti = app.mulai(kanvas.current!, gambar).berhenti
        muat.current!.hidden = true

        const teks = petunjuk.current!
        teks.textContent = window.matchMedia("(any-pointer:coarse)").matches
          ? "Joystick untuk jalan, geser layar untuk menengok, ketuk dinding untuk mengecat."
          : "W A S D untuk jalan, geser untuk menengok, E untuk pintu, klik dinding untuk mengecat."
        const hilang = () => setTimeout(() => (teks.hidden = true), 6000)
        const sekali = { once: true, signal: batal.signal }
        window.addEventListener("keydown", hilang, sekali)
        window.addEventListener("pointerdown", hilang, sekali)
      })
      .catch((error) => {
        console.error(error)
        if (muat.current) {
          muat.current.textContent =
            "Browser ini tidak bisa menampilkan rumah 3D. Coba buka di browser lain."
        }
      })

    return () => {
      batal.abort()
      berhenti?.()
    }
  }, [])

  return (
    <main id="konten" className="simulasi">
      <canvas
        ref={kanvas}
        id="rumah"
        tabIndex={0}
        aria-label="Rumah 3D. Jalan dengan W A S D atau tombol panah, geser untuk menengok, ketuk dinding untuk mengecat."
      />
      <header>
        <h1>Warna Kasih Abadi</h1>
        <span id="ruang" aria-live="polite" />
      </header>
      <p ref={petunjuk} id="petunjuk" />
      <button id="pintu" type="button" hidden />
      <div id="joystick" aria-hidden="true">
        <div id="tuas" />
      </div>
      <section id="panel" aria-labelledby="judul" hidden>
        <div className="atas">
          <h2 id="judul" />
          <button id="tutup" type="button">
            Tutup
          </button>
        </div>
        <div className="kini">
          <span id="contoh" />
          <div aria-live="polite">
            <span id="namawarna" />
            <span id="kodewarna" />
          </div>
        </div>
        <div className="pilih">
          <button id="satu" type="button">
            Dinding ini
          </button>
          <button id="semua" type="button">
            Seruangan
          </button>
        </div>
        <div className="pilih lini">
          <button id="lini-t-luc" type="button">
            T-LUC
          </button>
          <button id="lini-pedia-luc" type="button">
            Pedia-Luc
          </button>
          <button id="lini-dry-seal" type="button">
            DRY SEAL
          </button>
        </div>
        <p id="ketlini" />
        <div id="warna" />
      </section>
      <div ref={muat} id="muat" role="status">
        Rumahnya sedang disiapkan
      </div>
    </main>
  )
}
