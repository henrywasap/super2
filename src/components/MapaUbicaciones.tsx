import React, { useMemo, useState } from 'react';
import { MUEBLES_TRIMESTRALES, SkuCatalogo } from '../data/ceiba2025';
import { ArrowRightLeft, Layers, MapPin } from 'lucide-react';

interface MapaUbicacionesProps {
  productos: SkuCatalogo[];
  onReubicarSku: (
    sku: string,
    ubicacionSala: string,
    nivelSala: SkuCatalogo['nivelSala'],
    frentes: number,
    ubicacionBodega: string,
    nivelBodega: SkuCatalogo['nivelBodega']
  ) => void;
}

const MUEBLES_SALA = [
  'R1', 'R2', 'R3', 'R4', 'R5',
  'G01', 'G02', 'G03', 'G04', 'G05', 'G06', 'G07', 'G08', 'G09', 'G10', 'G11', 'G12',
  'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8',
  'E1', 'E2', 'E3', 'E4',
  'Z1', 'Z2', 'Z3'
];

const MUEBLES_BODEGA = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'T1', 'T2', 'T3', 'T4', 'F1', 'F2', 'F3'];

export const MapaUbicaciones: React.FC<MapaUbicacionesProps> = ({ productos, onReubicarSku }) => {
  const [trimestre, setTrimestre] = useState<1 | 2 | 3 | 4>(4);
  const [skuEdit, setSkuEdit] = useState(productos[0]?.sku ?? '');

  const prodActual = useMemo(
    () => productos.find((p) => p.sku === skuEdit) ?? productos[0],
    [productos, skuEdit]
  );

  const [sala, setSala] = useState(prodActual?.ubicacionSala ?? 'G01');
  const [nivelSala, setNivelSala] = useState<SkuCatalogo['nivelSala']>(prodActual?.nivelSala ?? 'N3');
  const [frentes, setFrentes] = useState(prodActual?.frentes ?? 1);
  const [bodega, setBodega] = useState(prodActual?.ubicacionBodega ?? 'B3');
  const [nivelBodega, setNivelBodega] = useState<SkuCatalogo['nivelBodega']>(prodActual?.nivelBodega ?? 'N2');
  const [mensaje, setMensaje] = useState<string | null>(null);

  const seleccionarSku = (sku: string) => {
    setSkuEdit(sku);
    const p = productos.find((x) => x.sku === sku);
    if (p) {
      setSala(p.ubicacionSala);
      setNivelSala(p.nivelSala);
      setFrentes(p.frentes);
      setBodega(p.ubicacionBodega);
      setNivelBodega(p.nivelBodega);
    }
    setMensaje(null);
  };

  const guardarReubicacion = () => {
    if (!prodActual) return;
    onReubicarSku(prodActual.sku, sala, nivelSala, frentes, bodega, nivelBodega);
    setMensaje(`Ubicación actualizada para ${prodActual.nombre}: Sala ${sala}-${nivelSala} (${frentes} frentes) · Bodega ${bodega}-${nivelBodega}.`);
  };

  const aplicarOptimizacionABC = () => {
    // Reubicación automática de muestra:
    // 1) Alta rotación A que está fuera de N3 pasa a N3 (altura de ojos) y aumenta frentes
    // 2) Baja rotación D que estorba en B3 (junto a puerta) pasa a B2 (fondo)
    let cambios = 0;
    productos.forEach((p) => {
      if (p.rotacionABC === 'A' && (p.nivelSala !== 'N3' || p.frentes < 2 || p.ubicacionBodega === 'B2')) {
        onReubicarSku(
          p.sku,
          p.ubicacionSala,
          'N3',
          Math.max(2, p.frentes),
          p.esPerecedero && p.categoria === 'Lácteos y huevos' ? 'F1' : 'B3',
          'N2'
        );
        cambios++;
      } else if (p.rotacionABC === 'D' && p.ubicacionBodega === 'B3') {
        onReubicarSku(p.sku, p.ubicacionSala, 'N1', 1, 'B2', 'N4');
        cambios++;
      }
    });
    setMensaje(`Slotting ABC ejecutado sobre ${cambios} SKU clave: alta rotación movida a N3 (ojos) + B3 (puerta de sala) y lenta rotación movida a B2.`);
  };

  const mueblesDelTrimestre = useMemo(
    () => MUEBLES_TRIMESTRALES.filter((m) => m.trimestre === trimestre),
    [trimestre]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-white border border-slate-200 rounded-xl p-5">
        <div>
          <p className="text-xs font-semibold text-[#457359]">
            Sala 300 m² (G01–G12, P1–P8, E1–E4, Z1–Z3, R1–R5) · Bodega 100 m² (B1–B6, T1–T4, F1–F3)
          </p>
          <h1 className="text-xl font-bold text-slate-900 mt-0.5">
            Mapa de Ubicaciones por Mueble, Nivel y Trimestre
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {([1, 2, 3, 4] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTrimestre(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  trimestre === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                T{t} 2025
              </button>
            ))}
          </div>
          <button
            onClick={aplicarOptimizacionABC}
            className="h-9 px-3.5 rounded-lg bg-[#457359] hover:bg-[#365c47] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Optimizar Slotting ABC
          </button>
        </div>
      </div>

      {mensaje && (
        <div className="bg-[#EDF4F0] border border-[#799F76] text-[#365c47] rounded-xl px-4 py-3 text-xs font-semibold">
          {mensaje}
        </div>
      )}

      {/* Editor de Ubicación de SKU */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#D37897]" />
          <h2 className="text-sm font-bold text-slate-900">
            Asignación de Mueble, Nivel (N1–N5) y Frentes (sin perder historial trimestral)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
          <div className="lg:col-span-2">
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Producto (SKU)</label>
            <select
              value={skuEdit}
              onChange={(e) => seleccionarSku(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs bg-white"
            >
              {productos.map((p) => (
                <option key={p.sku} value={p.sku}>
                  {p.sku} · {p.nombre} (Rot. {p.rotacionABC})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Mueble Sala</label>
            <select
              value={sala}
              onChange={(e) => setSala(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs bg-white font-mono-num"
            >
              {MUEBLES_SALA.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Nivel Sala</label>
            <select
              value={nivelSala}
              onChange={(e) => setNivelSala(e.target.value as SkuCatalogo['nivelSala'])}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs bg-white font-mono-num"
            >
              <option value="N5">N5 · Arriba</option>
              <option value="N4">N4 · Alto</option>
              <option value="N3">N3 · Ojos (Óptimo)</option>
              <option value="N2">N2 · Cintura</option>
              <option value="N1">N1 · Piso</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Frentes</label>
            <input
              type="number"
              min={1}
              max={6}
              value={frentes}
              onChange={(e) => setFrentes(Math.max(1, Number(e.target.value || 1)))}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-mono-num"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Bodega + Nivel</label>
            <div className="flex gap-1">
              <select
                value={bodega}
                onChange={(e) => setBodega(e.target.value)}
                className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs bg-white font-mono-num"
              >
                {MUEBLES_BODEGA.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <select
                value={nivelBodega}
                onChange={(e) => setNivelBodega(e.target.value as SkuCatalogo['nivelBodega'])}
                className="w-20 h-9 px-1.5 rounded-lg border border-slate-200 text-xs bg-white font-mono-num"
              >
                <option value="N1">N1</option>
                <option value="N2">N2</option>
                <option value="N3">N3</option>
                <option value="N4">N4</option>
              </select>
            </div>
          </div>

          <div>
            <button
              onClick={guardarReubicacion}
              className="w-full h-9 px-3 rounded-lg bg-[#D37897] hover:bg-[#c06383] text-white text-xs font-bold cursor-pointer"
            >
              Guardar Ubicación
            </button>
          </div>
        </div>
      </div>

      {/* Plano de Sala y Bodega del Trimestre + Alertas de Asignación */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#457359]" />
              Muebles clave del Trimestre {trimestre} (Datos reales 2025)
            </h2>
          </div>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2 px-3 text-left font-semibold">Mueble</th>
                  <th className="py-2 px-2 text-left font-semibold">Categoría</th>
                  <th className="py-2 px-2 text-right font-semibold">Venta/m ó Salidas</th>
                  <th className="py-2 px-3 text-right font-semibold">Quiebre / Merma</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mueblesDelTrimestre.map((m) => (
                  <tr key={`${m.trimestre}-${m.codigo}`}>
                    <td className="py-2 px-3 font-mono-num font-bold text-slate-900">{m.codigo}</td>
                    <td className="py-2 px-2 text-slate-700">{m.categoria}</td>
                    <td className="py-2 px-2 text-right font-mono-num">
                      {m.ventasPorMetro > 0
                        ? `$${m.ventasPorMetro.toLocaleString()}/m`
                        : `${m.unidadesRepuestas.toLocaleString()} u`}
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num font-semibold text-[#DC2626]">
                      {m.quiebrePorMetro > 0
                        ? `$${m.quiebrePorMetro.toLocaleString()}/m`
                        : `$${m.mermaCosto.toLocaleString()}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">
            Auditoría de Ubicación y Niveles por SKU
          </h2>
          <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-96 overflow-y-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2 px-3 text-left font-semibold">SKU / Producto</th>
                  <th className="py-2 px-2 text-center font-semibold">ABC</th>
                  <th className="py-2 px-2 text-left font-semibold">Sala</th>
                  <th className="py-2 px-2 text-left font-semibold">Bodega</th>
                  <th className="py-2 px-3 text-left font-semibold">Diagnóstico</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productos.map((p) => {
                  const malNivel = p.rotacionABC === 'A' && p.nivelSala !== 'N3';
                  const malBodega =
                    (p.rotacionABC === 'A' && p.ubicacionBodega === 'B2') ||
                    (p.rotacionABC === 'D' && p.ubicacionBodega === 'B3');
                  return (
                    <tr
                      key={p.sku}
                      onClick={() => seleccionarSku(p.sku)}
                      className="hover:bg-slate-50 cursor-pointer"
                    >
                      <td className="py-2 px-3">
                        <div className="font-semibold text-slate-900">{p.nombre}</div>
                        <div className="text-[11px] font-mono-num text-slate-500">
                          {p.sku} · {p.frentes} frente(s)
                        </div>
                      </td>
                      <td className="py-2 px-2 text-center font-mono-num font-bold">{p.rotacionABC}</td>
                      <td className="py-2 px-2 font-mono-num">
                        {p.ubicacionSala}-{p.nivelSala}
                      </td>
                      <td className="py-2 px-2 font-mono-num">
                        {p.ubicacionBodega}-{p.nivelBodega}
                      </td>
                      <td className="py-2 px-3">
                        {malNivel || malBodega ? (
                          <span className="text-[#D97706] font-semibold">
                            {malNivel ? 'Mover a N3 (ojos)' : 'Reubicar bodega'}
                          </span>
                        ) : (
                          <span className="text-[#16A34A] font-semibold">Óptimo</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
