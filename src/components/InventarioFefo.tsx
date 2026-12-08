import React, { useMemo, useState } from 'react';
import { SkuCatalogo } from '../data/ceiba2025';
import { AlertTriangle, ClipboardCheck, PackagePlus, Trash2 } from 'lucide-react';

export interface MermaRegistro {
  id: string;
  fecha: string;
  sku: string;
  nombre: string;
  loteId: string;
  motivo: 'Vencimiento' | 'Rotura / daño' | 'Humedad / plaga' | 'Ajuste por conteo físico';
  cantidad: number;
  costoTotalConIva: number;
  ubicacion: string;
}

interface InventarioFefoProps {
  productos: SkuCatalogo[];
  mermas: MermaRegistro[];
  onAgregarLote: (sku: string, loteId: string, cantidad: number, fechaVenc: string, ubicacion: string) => void;
  onRegistrarMerma: (merma: MermaRegistro) => void;
  onAplicarConteoCiego: (sku: string, conteoFisico: number) => void;
}

export const InventarioFefo: React.FC<InventarioFefoProps> = ({
  productos,
  mermas,
  onAgregarLote,
  onRegistrarMerma,
  onAplicarConteoCiego
}) => {
  const [filtro, setFiltro] = useState('');
  const [soloPerecederos, setSoloPerecederos] = useState(false);

  // Nuevo lote FEFO
  const [loteSku, setLoteSku] = useState(productos[0]?.sku ?? '');
  const [loteId, setLoteId] = useState(`LOT-${Date.now().toString().slice(-5)}`);
  const [loteCant, setLoteCant] = useState(12);
  const [loteVenc, setLoteVenc] = useState('2025-12-18');

  // Merma clasificada
  const [mermaSku, setMermaSku] = useState(productos[0]?.sku ?? '');
  const [mermaMotivo, setMermaMotivo] = useState<MermaRegistro['motivo']>('Vencimiento');
  const [mermaCant, setMermaCant] = useState(1);

  // Conteo físico ciego
  const [conteoSku, setConteoSku] = useState(productos[7]?.sku ?? productos[0]?.sku ?? '');
  const [conteoInput, setConteoInput] = useState('');
  const [resultadoConteo, setResultadoConteo] = useState<{
    sku: string;
    teorico: number;
    fisico: number;
    diferencia: number;
    costoImpacto: number;
  } | null>(null);

  const hoyISO = '2025-12-08';

  const productosFiltrados = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    return productos.filter((p) => {
      if (soloPerecederos && !p.esPerecedero) return false;
      if (!q) return true;
      return (
        p.sku.toLowerCase().includes(q) ||
        p.nombre.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q)
      );
    });
  }, [productos, filtro, soloPerecederos]);

  const crearLote = () => {
    const prod = productos.find((p) => p.sku === loteSku);
    if (!prod || loteCant <= 0 || !loteVenc) return;
    onAgregarLote(prod.sku, loteId, loteCant, loteVenc, `${prod.ubicacionBodega}-${prod.nivelBodega}`);
    setLoteId(`LOT-${Math.floor(10000 + Math.random() * 89999)}`);
  };

  const guardarMerma = () => {
    const prod = productos.find((p) => p.sku === mermaSku);
    if (!prod || mermaCant <= 0) return;
    const loteTop = [...prod.lotes].sort((a, b) => a.fechaVencimiento.localeCompare(b.fechaVencimiento))[0];
    onRegistrarMerma({
      id: `MRM-${Date.now().toString().slice(-5)}`,
      fecha: hoyISO,
      sku: prod.sku,
      nombre: prod.nombre,
      loteId: loteTop?.loteId ?? 'GENERAL',
      motivo: mermaMotivo,
      cantidad: mermaCant,
      costoTotalConIva: Number((mermaCant * prod.costoUnitario).toFixed(2)),
      ubicacion: `${prod.ubicacionSala} / ${prod.ubicacionBodega}`
    });
    setMermaCant(1);
  };

  const procesarConteoCiego = () => {
    const prod = productos.find((p) => p.sku === conteoSku);
    if (!prod || conteoInput === '') return;
    const fisico = Math.max(0, Number(conteoInput));
    const diferencia = fisico - prod.stockActual;
    setResultadoConteo({
      sku: prod.sku,
      teorico: prod.stockActual,
      fisico,
      diferencia,
      costoImpacto: Number((Math.abs(diferencia) * prod.costoUnitario).toFixed(2))
    });
    onAplicarConteoCiego(prod.sku, fisico);
    setConteoInput('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200 rounded-xl p-5">
        <div>
          <p className="text-xs font-semibold text-[#457359]">
            Lotes y Vencimientos FEFO · Mermas Clasificadas · Conteo Físico Ciego
          </p>
          <h1 className="text-xl font-bold text-slate-900 mt-0.5">
            Inventario con Control de Caducidad y Mermas
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={soloPerecederos}
              onChange={(e) => setSoloPerecederos(e.target.checked)}
            />
            Solo perecederos (Pan/Lácteos)
          </label>
          <input
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Buscar SKU o categoría..."
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs w-56"
          />
        </div>
      </div>

      {/* Formularios operativos de Control: Ingreso Lote FEFO, Merma Clasificada, Conteo Ciego */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 1. Ingreso de Lote FEFO */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <PackagePlus className="w-4 h-4 text-[#457359]" />
            Registrar Lote con Vencimiento (FEFO)
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Producto</label>
            <select
              value={loteSku}
              onChange={(e) => setLoteSku(e.target.value)}
              className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs bg-white"
            >
              {productos.map((p) => (
                <option key={p.sku} value={p.sku}>
                  {p.sku} · {p.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Código Lote</label>
              <input
                value={loteId}
                onChange={(e) => setLoteId(e.target.value)}
                className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs font-mono-num"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Cantidad</label>
              <input
                type="number"
                min={1}
                value={loteCant}
                onChange={(e) => setLoteCant(Math.max(1, Number(e.target.value || 1)))}
                className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs font-mono-num"
              />
            </div>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Fecha de Vencimiento</label>
            <input
              type="date"
              value={loteVenc}
              onChange={(e) => setLoteVenc(e.target.value)}
              className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs font-mono-num"
            />
          </div>
          <button
            onClick={crearLote}
            className="w-full h-9 rounded-lg bg-[#457359] text-white text-xs font-semibold hover:bg-[#365c47] cursor-pointer"
          >
            Ingresar Lote FEFO
          </button>
        </div>

        {/* 2. Registro de Merma Clasificada */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Trash2 className="w-4 h-4 text-[#DC2626]" />
            Registrar Merma Clasificada
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Producto</label>
            <select
              value={mermaSku}
              onChange={(e) => setMermaSku(e.target.value)}
              className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs bg-white"
            >
              {productos.map((p) => (
                <option key={p.sku} value={p.sku}>
                  {p.sku} · {p.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Motivo exacto</label>
              <select
                value={mermaMotivo}
                onChange={(e) => setMermaMotivo(e.target.value as MermaRegistro['motivo'])}
                className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs bg-white"
              >
                <option value="Vencimiento">Vencimiento</option>
                <option value="Rotura / daño">Rotura / daño</option>
                <option value="Humedad / plaga">Humedad / plaga</option>
                <option value="Ajuste por conteo físico">Ajuste por conteo físico</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Unidades</label>
              <input
                type="number"
                min={1}
                value={mermaCant}
                onChange={(e) => setMermaCant(Math.max(1, Number(e.target.value || 1)))}
                className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs font-mono-num"
              />
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Separa el vencimiento del ajuste por conteo físico para que Lácteos y Panadería no mezclen causas distintas.
          </p>
          <button
            onClick={guardarMerma}
            className="w-full h-9 rounded-lg bg-[#DC2626] text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
          >
            Registrar Salida por Merma
          </button>
        </div>

        {/* 3. Conteo Físico Ciego */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ClipboardCheck className="w-4 h-4 text-[#D37897]" />
            Conteo Físico Ciego (Trazabilidad)
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Producto a contar</label>
            <select
              value={conteoSku}
              onChange={(e) => {
                setConteoSku(e.target.value);
                setResultadoConteo(null);
              }}
              className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs bg-white"
            >
              {productos.map((p) => (
                <option key={p.sku} value={p.sku}>
                  {p.sku} · {p.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">
              Cantidad contada físicamente (stock teórico oculto)
            </label>
            <input
              type="number"
              min={0}
              value={conteoInput}
              onChange={(e) => setConteoInput(e.target.value)}
              placeholder="Cuenta sala + bodega sin ver el sistema..."
              className="w-full h-9 px-2 rounded-lg border border-slate-200 text-xs font-mono-num"
            />
          </div>
          <button
            onClick={procesarConteoCiego}
            className="w-full h-9 rounded-lg bg-[#D37897] text-white text-xs font-semibold hover:bg-[#c06383] cursor-pointer"
          >
            Confirmar Conteo y Calcular Variación
          </button>
          {resultadoConteo && (
            <div className="text-[11px] border border-slate-200 rounded-lg p-2.5 bg-slate-50 font-mono-num">
              Teórico: {resultadoConteo.teorico} u · Contado: {resultadoConteo.fisico} u ·{' '}
              <strong className={resultadoConteo.diferencia < 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'}>
                Dif: {resultadoConteo.diferencia} u (${resultadoConteo.costoImpacto.toFixed(2)})
              </strong>
            </div>
          )}
        </div>
      </div>

      {/* Tabla principal de Catálogo + Lotes FEFO + Mín/Máx Dinámico */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Catálogo con Lotes FEFO, Mínimo Dinámico y Semáforo de Caducidad
        </h2>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#F9DEE5] text-slate-800">
                <th className="py-2 px-3 text-left font-bold">SKU / Producto</th>
                <th className="py-2 px-2 text-left font-bold">Ubicación</th>
                <th className="py-2 px-2 text-right font-bold">Stock</th>
                <th className="py-2 px-2 text-right font-bold">Mín. Viejo → Sugerido</th>
                <th className="py-2 px-2 text-left font-bold">Lote FEFO próximo a vencer</th>
                <th className="py-2 px-3 text-right font-bold">Merma 2025</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {productosFiltrados.map((p) => {
                const loteTop = [...p.lotes].sort((a, b) => a.fechaVencimiento.localeCompare(b.fechaVencimiento))[0];
                const vencido = loteTop && loteTop.fechaVencimiento < hoyISO;
                const proximo = loteTop && !vencido && loteTop.fechaVencimiento <= '2025-12-15';
                return (
                  <tr key={p.sku} className="hover:bg-slate-50">
                    <td className="py-2 px-3">
                      <div className="font-semibold text-slate-900">{p.nombre}</div>
                      <div className="text-[11px] text-slate-500">
                        {p.sku} · {p.categoria} · Costo ${p.costoUnitario.toFixed(2)}
                      </div>
                    </td>
                    <td className="py-2 px-2 font-mono-num">
                      {p.ubicacionSala}-{p.nivelSala} · Bod {p.ubicacionBodega}
                    </td>
                    <td className="py-2 px-2 text-right font-mono-num font-bold">
                      {p.stockActual} u
                    </td>
                    <td className="py-2 px-2 text-right font-mono-num">
                      <span className="text-slate-400">{p.minimoActual}</span> →{' '}
                      <strong className="text-[#457359]">{p.minimoDinamicoSugerido}</strong>
                    </td>
                    <td className="py-2 px-2 font-mono-num">
                      {loteTop ? (
                        <div className="flex items-center gap-1.5">
                          {(vencido || proximo) && (
                            <AlertTriangle className={`w-3.5 h-3.5 ${vencido ? 'text-[#DC2626]' : 'text-[#D97706]'}`} />
                          )}
                          <span className={vencido ? 'text-[#DC2626] font-bold' : proximo ? 'text-[#D97706] font-semibold' : 'text-slate-700'}>
                            {loteTop.loteId} · {loteTop.fechaVencimiento} ({loteTop.cantidad} u)
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400">Sin lote</span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num text-[#DC2626] font-semibold">
                      ${p.mermaAnualCosto.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Últimas mermas registradas en el turno */}
      {mermas.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <h3 className="text-sm font-bold text-slate-900">Registro de Mermas y Ajustes del Día</h3>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2 px-3 text-left font-semibold">ID</th>
                  <th className="py-2 px-2 text-left font-semibold">Producto</th>
                  <th className="py-2 px-2 text-left font-semibold">Motivo</th>
                  <th className="py-2 px-2 text-right font-semibold">Cant.</th>
                  <th className="py-2 px-3 text-right font-semibold">Costo c/IVA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mermas.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 px-3 font-mono-num">{m.id}</td>
                    <td className="py-2 px-2 font-semibold">{m.nombre} ({m.loteId})</td>
                    <td className="py-2 px-2">{m.motivo}</td>
                    <td className="py-2 px-2 text-right font-mono-num">{m.cantidad}</td>
                    <td className="py-2 px-3 text-right font-mono-num text-[#DC2626] font-bold">
                      ${m.costoTotalConIva.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
