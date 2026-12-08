import React, { useMemo, useState } from 'react';
import {
  CATEGORIAS_2025,
  CATALOGO_SKUS_CLAVE,
  CLIENTES_FIADO_2025,
  CategoriaResumen,
  ClienteFiado,
  EmpleadoPlanilla,
  EMPLEADOS_2025,
  MUEBLES_TRIMESTRALES,
  MesResumen,
  ORDENES_3WAY_EJEMPLO,
  PROVEEDORES_2025,
  ProveedorResumen,
  RESUMEN_MENSUAL_2025,
  SkuCatalogo
} from '../data/ceiba2025';
import { CajeroResumenCsv, TurnoResumenCsv } from '../utils/ceibaAnalytics';
import {
  AlertTriangle,
  Banknote,
  CreditCard,
  MapPin,
  PackageX,
  TrendingDown,
  Truck,
  Users,
  Wallet
} from 'lucide-react';

type FiltroPeriodo = 'ANIO' | 'T1' | 'T2' | 'T3' | 'T4' | number;
type FugaTab =
  | 'todas'
  | 'ubicacion'
  | 'mermas'
  | 'caja'
  | 'tarjetas'
  | 'fiado'
  | 'proveedores'
  | 'personal'
  | 'resultado';

interface DashboardFugasProps {
  resumenMensual?: MesResumen[];
  categorias?: CategoriaResumen[];
  productos?: SkuCatalogo[];
  clientesFiado?: ClienteFiado[];
  proveedores?: ProveedorResumen[];
  empleados?: EmpleadoPlanilla[];
  desgloseCaja?: (meses: number[]) => {
    porCajero: CajeroResumenCsv[];
    porTurno: TurnoResumenCsv[];
  };
}

const fmt = (n: number) =>
  n < 0
    ? `-$${Math.abs(Math.round(n)).toLocaleString('en-US')}`
    : `$${Math.round(n).toLocaleString('en-US')}`;

const fmtDec = (n: number) =>
  n < 0
    ? `-$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const DashboardFugas: React.FC<DashboardFugasProps> = ({
  resumenMensual = RESUMEN_MENSUAL_2025,
  categorias = CATEGORIAS_2025,
  productos = CATALOGO_SKUS_CLAVE,
  clientesFiado = CLIENTES_FIADO_2025,
  proveedores = PROVEEDORES_2025,
  empleados = EMPLEADOS_2025,
  desgloseCaja
}) => {
  const [periodo, setPeriodo] = useState<FiltroPeriodo>('ANIO');
  const [fugaActiva, setFugaActiva] = useState<FugaTab>('todas');

  const mesesFiltrados = useMemo<MesResumen[]>(() => {
    if (periodo === 'ANIO') return resumenMensual;
    if (periodo === 'T1') return resumenMensual.filter((m) => m.trimestre === 1);
    if (periodo === 'T2') return resumenMensual.filter((m) => m.trimestre === 2);
    if (periodo === 'T3') return resumenMensual.filter((m) => m.trimestre === 3);
    if (periodo === 'T4') return resumenMensual.filter((m) => m.trimestre === 4);
    return resumenMensual.filter((m) => m.mesIndex === periodo);
  }, [periodo, resumenMensual]);

  const cajaCajeroYTurno = useMemo(() => {
    if (!desgloseCaja) return { porCajero: [], porTurno: [] };
    return desgloseCaja(mesesFiltrados.map((m) => m.mesIndex));
  }, [desgloseCaja, mesesFiltrados]);

  const etiquetaPeriodo = useMemo(() => {
    if (periodo === 'ANIO') return 'Todo el año 2025 (12 meses)';
    if (typeof periodo === 'string') return `Trimestre ${periodo} · 2025`;
    return `${mesesFiltrados[0]?.mes ?? ''} 2025`;
  }, [periodo, mesesFiltrados]);

  const trimestreSeleccionado = useMemo<1 | 2 | 3 | 4>(() => {
    if (periodo === 'T1') return 1;
    if (periodo === 'T2') return 2;
    if (periodo === 'T3') return 3;
    if (periodo === 'T4') return 4;
    if (typeof periodo === 'number') return mesesFiltrados[0]?.trimestre ?? 4;
    return 4;
  }, [periodo, mesesFiltrados]);

  const totales = useMemo(() => {
    return mesesFiltrados.reduce(
      (acc, m) => {
        acc.ventasBrutas += m.ventasBrutas;
        acc.ventasNetas += m.ventasNetas;
        acc.costoVendido += m.costoVendido;
        acc.ventaNoRealizada += m.ventaNoRealizada;
        acc.mermaSinIva += m.mermaRegistradaSinIva;
        acc.mermaConIva += m.mermaTotalConIva;
        acc.mermaVencimiento += m.mermaVencimiento;
        acc.mermaAjuste += m.mermaAjusteConteo;
        acc.mermaRotura += m.mermaRoturaDano;
        acc.mermaHumedad += m.mermaHumedadPlaga;
        acc.diferenciaCaja += m.diferenciaNetaCaja;
        acc.faltantesCaja += m.faltantesCaja;
        acc.sobrantesCaja += m.sobrantesCaja;
        acc.turnosCaja += m.turnosCaja;
        acc.turnosConFaltante += m.turnosConFaltante;
        acc.anulacionesCant += m.anulacionesCantidad;
        acc.anulacionesMonto += m.anulacionesMonto;
        acc.ventasTarjeta += m.tarjeta;
        acc.comisionTarjetaConIva += m.comisionTarjetasConIva;
        acc.comisionTarjetaSinIva += m.comisionTarjetasSinIva;
        acc.depositosTarjeta += m.depositosTarjetaRecibidos;
        acc.diferenciaTarjeta += m.diferenciaTarjeta;
        acc.lotesSinDeposito += m.lotesSinDeposito;
        acc.contracargos += m.contracargos;
        acc.recargosMora += m.recargosMoraProveedores;
        acc.planilla += m.planillaCostoEmpresa;
        acc.gastosOp += m.gastosOperativos;
        acc.utilidad += m.utilidadAntesImpuestos;
        acc.utilidadEspMin += m.utilidadEsperadaMin;
        acc.utilidadEspMax += m.utilidadEsperadaMax;
        return acc;
      },
      {
        ventasBrutas: 0,
        ventasNetas: 0,
        costoVendido: 0,
        ventaNoRealizada: 0,
        mermaSinIva: 0,
        mermaConIva: 0,
        mermaVencimiento: 0,
        mermaAjuste: 0,
        mermaRotura: 0,
        mermaHumedad: 0,
        diferenciaCaja: 0,
        faltantesCaja: 0,
        sobrantesCaja: 0,
        turnosCaja: 0,
        turnosConFaltante: 0,
        anulacionesCant: 0,
        anulacionesMonto: 0,
        ventasTarjeta: 0,
        comisionTarjetaConIva: 0,
        comisionTarjetaSinIva: 0,
        depositosTarjeta: 0,
        diferenciaTarjeta: 0,
        lotesSinDeposito: 0,
        contracargos: 0,
        recargosMora: 0,
        planilla: 0,
        gastosOp: 0,
        utilidad: 0,
        utilidadEspMin: 0,
        utilidadEspMax: 0
      }
    );
  }, [mesesFiltrados]);

  const cxcTotales = useMemo(() => {
    return clientesFiado.reduce(
      (acc, c) => {
        acc.d0_30 += c.d0_30;
        acc.d31_60 += c.d31_60;
        acc.d61_90 += c.d61_90;
        acc.d90Plus += c.d90Plus;
        acc.saldoTotal += c.saldoTotal;
        return acc;
      },
      { d0_30: 0, d31_60: 0, d61_90: 0, d90Plus: 0, saldoTotal: 0 }
    );
  }, [clientesFiado]);

  const margenNetoPct = totales.ventasNetas > 0 ? (totales.utilidad / totales.ventasNetas) * 100 : 0;
  const fugasDirectasPnl =
    totales.mermaSinIva +
    Math.abs(totales.diferenciaCaja) +
    Math.abs(totales.diferenciaTarjeta) +
    totales.recargosMora;
  const margenPerdidoPorQuiebres = totales.ventaNoRealizada * 0.24;

  const mueblesPeriodo = useMemo(
    () => MUEBLES_TRIMESTRALES.filter((m) => m.trimestre === trimestreSeleccionado),
    [trimestreSeleccionado]
  );

  const tabs: { id: FugaTab; label: string; monto: string }[] = [
    { id: 'todas', label: 'Resumen Ejecutivo (8 Fugas)', monto: fmt(fugasDirectasPnl) },
    { id: 'ubicacion', label: '1. Ubicación y Quiebres', monto: fmt(totales.ventaNoRealizada) },
    { id: 'mermas', label: '2. Mermas y Conteos', monto: fmt(totales.mermaConIva) },
    { id: 'caja', label: '3. Caja y Anulaciones', monto: fmt(Math.abs(totales.diferenciaCaja)) },
    { id: 'tarjetas', label: '4. Tarjetas y Bancos', monto: fmt(Math.abs(totales.diferenciaTarjeta)) },
    { id: 'fiado', label: '5. Fiado (CxC)', monto: fmt(cxcTotales.saldoTotal) },
    { id: 'proveedores', label: '6. Proveedores', monto: fmt(totales.recargosMora) },
    { id: 'personal', label: '7. Personal y Liquidación', monto: '$1,992+' },
    { id: 'resultado', label: '8. Resultado Esperado', monto: fmt(totales.utilidad) }
  ];

  const mostrar = (id: FugaTab) => fugaActiva === 'todas' || fugaActiva === id;

  return (
    <div className="space-y-6">
      {/* Encabezado y Selector de Periodo */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white border border-slate-200 rounded-xl p-5">
        <div>
          <p className="text-xs font-semibold text-[#457359]">
            Súper La Ceiba · Informe Ejecutivo para Don Rigoberto Alvarado
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Dashboard de Fugas: dónde se está yendo el dinero
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Periodo analizado: <strong className="text-slate-900">{etiquetaPeriodo}</strong> · Calculado en vivo desde los archivos CSV ({productos.length} SKUs · {totales.turnosCaja.toLocaleString()} turnos).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="filtroPeriodoFugas" className="text-xs font-semibold text-slate-600">
            Filtrar periodo:
          </label>
          <select
            id="filtroPeriodoFugas"
            value={String(periodo)}
            onChange={(e) => {
              const v = e.target.value;
              if (v === 'ANIO' || v === 'T1' || v === 'T2' || v === 'T3' || v === 'T4') {
                setPeriodo(v);
              } else {
                setPeriodo(Number(v));
              }
            }}
            className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#D37897]"
          >
            <option value="ANIO">Año completo 2025</option>
            <optgroup label="Por Trimestre">
              <option value="T1">Trimestre 1 (Ene – Mar)</option>
              <option value="T2">Trimestre 2 (Abr – Jun)</option>
              <option value="T3">Trimestre 3 (Jul – Sep)</option>
              <option value="T4">Trimestre 4 (Oct – Dic)</option>
            </optgroup>
            <optgroup label="Por Mes">
              {resumenMensual.map((m) => (
                <option key={m.mesIndex} value={m.mesIndex}>
                  {m.mes} 2025 (T{m.trimestre})
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>

      {/* KPIs de Resumen Ejecutivo */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Utilidad Real vs Esperada (6%–8%)</span>
            <TrendingDown className="w-4 h-4 text-[#D37897]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono-num">{fmt(totales.utilidad)}</span>
            <span className="text-xs font-semibold text-[#DC2626] font-mono-num">
              ({margenNetoPct.toFixed(1)}% real)
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1.5">
            Debió quedar entre <strong className="font-mono-num">{fmt(totales.utilidadEspMin)}</strong> y{' '}
            <strong className="font-mono-num">{fmt(totales.utilidadEspMax)}</strong>. Faltan{' '}
            <strong className="text-[#DC2626] font-mono-num">{fmt(totales.utilidadEspMin - totales.utilidad)}</strong> para el 6%.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Dinero Perdido en Fugas Directas</span>
            <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-[#DC2626] font-mono-num">
            {fmt(fugasDirectasPnl)}
          </div>
          <p className="text-xs text-slate-600 mt-1.5">
            Mermas ({fmt(totales.mermaSinIva)}) + Faltantes caja ({fmt(Math.abs(totales.diferenciaCaja))}) + Tarjetas ({fmt(Math.abs(totales.diferenciaTarjeta))}) + Mora ({fmt(totales.recargosMora)}).
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Ventas Perdidas por Estante Vacío</span>
            <PackageX className="w-4 h-4 text-[#D97706]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-num">
            {fmt(totales.ventaNoRealizada)}
          </div>
          <p className="text-xs text-slate-600 mt-1.5">
            Clientes buscaron producto y la góndola estaba vacía (margen bruto perdido ≈{' '}
            <strong className="font-mono-num">{fmt(margenPerdidoPorQuiebres)}</strong>).
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Fiado Vencido y Pasivo Laboral</span>
            <Wallet className="w-4 h-4 text-[#457359]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-num">{fmt(cxcTotales.saldoTotal + 1992)}</div>
          <p className="text-xs text-slate-600 mt-1.5">
            {fmt(cxcTotales.saldoTotal)} en fiado ({fmt(cxcTotales.d90Plus)} +90d) + ~$1,771 liquidación Kevin Orellana + $221 ajuste mínimo.
          </p>
        </div>
      </div>

      {/* Navegación por las 8 fugas */}
      <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-xl p-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setFugaActiva(t.id)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer ${
              fugaActiva === t.id
                ? 'bg-[#457359] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span>{t.label}</span>
            <span
              className={`font-mono-num text-[11px] ${
                fugaActiva === t.id ? 'text-white/90' : 'text-slate-500'
              }`}
            >
              {t.monto}
            </span>
          </button>
        ))}
      </div>

      {/* FUGA 1: UBICACIÓN Y QUIEBRES */}
      {mostrar('ubicacion') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-[#457359]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  1. Fuga por Ubicación: estantes vacíos mientras hay producto en bodega
                </h2>
                <p className="text-xs text-slate-600">
                  Top SKUs con mayor venta perdida calculados desde <code>quiebres_mensual.csv</code> y <code>catalogo.csv</code>.
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-xs text-slate-500">Venta no realizada ({etiquetaPeriodo})</div>
              <div className="text-lg font-bold text-[#D97706]">{fmt(totales.ventaNoRealizada)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-bold text-slate-700 mb-2">
                Top 10 productos con más venta perdida (quiebre en góndola)
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-3 text-left font-semibold">Producto</th>
                      <th className="py-2 px-2 text-left font-semibold">Ubicación</th>
                      <th className="py-2 px-2 text-right font-semibold">Días vacío</th>
                      <th className="py-2 px-3 text-right font-semibold">Venta perdida</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {productos
                      .filter((s) => s.ventaNoRealizadaAnual > 0)
                      .sort((a, b) => b.ventaNoRealizadaAnual - a.ventaNoRealizadaAnual)
                      .slice(0, 10)
                      .map((s) => (
                        <tr key={s.sku} className="hover:bg-slate-50">
                          <td className="py-2 px-3">
                            <div className="font-semibold text-slate-900">{s.nombre}</div>
                            <div className="text-[11px] text-slate-500">
                              {s.sku} · Rotación {s.rotacionABC} · {s.frentes} frente(s)
                            </div>
                          </td>
                          <td className="py-2 px-2 font-mono-num text-slate-700">
                            Sala {s.ubicacionSala}-{s.nivelSala} · Bod {s.ubicacionBodega}
                          </td>
                          <td className="py-2 px-2 text-right font-mono-num text-[#DC2626] font-semibold">
                            {s.diasAgotadoGondola} d
                          </td>
                          <td className="py-2 px-3 text-right font-mono-num font-bold text-slate-900">
                            {fmt(s.ventaNoRealizadaAnual)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-700 mb-2">
                Desempeño por mueble en Trimestre {trimestreSeleccionado} (ventas/metro vs quiebres)
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-3 text-left font-semibold">Mueble</th>
                      <th className="py-2 px-2 text-left font-semibold">Categoría T{trimestreSeleccionado}</th>
                      <th className="py-2 px-2 text-right font-semibold">Venta/m</th>
                      <th className="py-2 px-2 text-right font-semibold">Quiebre/m</th>
                      <th className="py-2 px-3 text-right font-semibold">Sin mov.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mueblesPeriodo.map((m) => (
                      <tr key={`${m.trimestre}-${m.codigo}`} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono-num font-bold text-slate-900">{m.codigo}</td>
                        <td className="py-2 px-2 text-slate-700">{m.categoria}</td>
                        <td className="py-2 px-2 text-right font-mono-num">
                          {m.ventasPorMetro > 0 ? fmt(m.ventasPorMetro) : `${m.unidadesRepuestas.toLocaleString()} u`}
                        </td>
                        <td className="py-2 px-2 text-right font-mono-num text-[#D97706] font-semibold">
                          {m.quiebrePorMetro > 0 ? fmt(m.quiebrePorMetro) : fmt(m.mermaCosto)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono-num">
                          {m.skusSinMovimiento > 0 ? (
                            <span className="text-[#DC2626] font-bold">{m.skusSinMovimiento} SKU</span>
                          ) : (
                            <span className="text-slate-400">0</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FUGA 2: MERMAS */}
      {mostrar('mermas') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <PackageX className="w-5 h-5 text-[#DC2626]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  2. Fuga por Mermas: vencimientos de panadería y diferencias ocultas de conteo
                </h2>
                <p className="text-xs text-slate-600">
                  Cifras procesadas directamente desde <code>mermas.csv</code> (5,104 registros) y <code>conteos_fisicos.csv</code>.
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-xs text-slate-500">Merma a costo con IVA ({etiquetaPeriodo})</div>
              <div className="text-lg font-bold text-[#DC2626]">{fmt(totales.mermaConIva)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Vencimiento (falta FEFO)</div>
              <div className="text-lg font-bold text-[#DC2626] font-mono-num mt-0.5">{fmt(totales.mermaVencimiento)}</div>
              <div className="text-[11px] text-slate-500 font-mono-num">
                {totales.mermaConIva > 0 ? ((totales.mermaVencimiento / totales.mermaConIva) * 100).toFixed(1) : '0'}% del total
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Ajuste por conteo físico</div>
              <div className="text-lg font-bold text-[#D97706] font-mono-num mt-0.5">{fmt(totales.mermaAjuste)}</div>
              <div className="text-[11px] text-slate-500 font-mono-num">
                {totales.mermaConIva > 0 ? ((totales.mermaAjuste / totales.mermaConIva) * 100).toFixed(1) : '0'}% del total
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Rotura / daño</div>
              <div className="text-lg font-bold text-slate-900 font-mono-num mt-0.5">{fmt(totales.mermaRotura)}</div>
              <div className="text-[11px] text-slate-500 font-mono-num">
                {totales.mermaConIva > 0 ? ((totales.mermaRotura / totales.mermaConIva) * 100).toFixed(1) : '0'}% del total
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Humedad / plaga (lluvias)</div>
              <div className="text-lg font-bold text-slate-900 font-mono-num mt-0.5">{fmt(totales.mermaHumedad)}</div>
              <div className="text-[11px] text-slate-500">Concentrado en Jul–Oct</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-bold text-slate-700 mb-2">Merma por categoría (anual con IVA)</h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-3 text-left font-semibold">Categoría</th>
                      <th className="py-2 px-2 text-right font-semibold">Ventas</th>
                      <th className="py-2 px-2 text-right font-semibold">Merma $</th>
                      <th className="py-2 px-3 text-right font-semibold">Merma / Vta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {categorias
                      .slice()
                      .sort((a, b) => b.mermaCostoConIva - a.mermaCostoConIva)
                      .slice(0, 7)
                      .map((c) => (
                        <tr key={c.categoria} className="hover:bg-slate-50">
                          <td className="py-2 px-3 font-semibold text-slate-900">{c.categoria}</td>
                          <td className="py-2 px-2 text-right font-mono-num">{fmt(c.ventasConIva)}</td>
                          <td className="py-2 px-2 text-right font-mono-num font-bold text-[#DC2626]">{fmt(c.mermaCostoConIva)}</td>
                          <td className="py-2 px-3 text-right font-mono-num">
                            <span className={c.mermaSobreVentasPct > 3 ? 'text-[#DC2626] font-bold' : 'text-slate-600'}>
                              {c.mermaSobreVentasPct.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-slate-700 mb-2">Desglose mensual de mermas ({etiquetaPeriodo})</h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-3 text-left font-semibold">Mes</th>
                      <th className="py-2 px-2 text-right font-semibold">Vencim.</th>
                      <th className="py-2 px-2 text-right font-semibold">Conteo</th>
                      <th className="py-2 px-2 text-right font-semibold">Daño/Hum.</th>
                      <th className="py-2 px-3 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mesesFiltrados.map((m) => (
                      <tr key={m.mesIndex} className="hover:bg-slate-50">
                        <td className="py-1.5 px-3 font-semibold text-slate-900">{m.mes}</td>
                        <td className="py-1.5 px-2 text-right font-mono-num">{fmt(m.mermaVencimiento)}</td>
                        <td className={`py-1.5 px-2 text-right font-mono-num ${m.mermaAjusteConteo > 1000 ? 'text-[#DC2626] font-bold' : ''}`}>
                          {fmt(m.mermaAjusteConteo)}
                        </td>
                        <td className="py-1.5 px-2 text-right font-mono-num">{fmt(m.mermaRoturaDano + m.mermaHumedadPlaga)}</td>
                        <td className="py-1.5 px-3 text-right font-mono-num font-bold">{fmt(m.mermaTotalConIva)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FUGA 3: CAJA Y ANULACIONES (POR MES, TURNO Y CAJERO) */}
      {mostrar('caja') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <Banknote className="w-5 h-5 text-[#DC2626]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3. Fuga en Caja: faltantes por mes, turno (AM/PM) y cajero; retiros y anulaciones
                </h2>
                <p className="text-xs text-slate-600">
                  El 91.5% de los faltantes ocurre en el turno PM y Kevin Orellana concentró 775 anulaciones ($3,459) antes de su despido el 18 de agosto.
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-xs text-slate-500">Faltante neto en caja ({etiquetaPeriodo})</div>
              <div className="text-lg font-bold text-[#DC2626]">{fmt(totales.diferenciaCaja)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Turnos con faltante</div>
              <div className="text-lg font-bold text-slate-900 font-mono-num">
                {totales.turnosConFaltante} / {totales.turnosCaja}
              </div>
              <div className="text-[11px] text-slate-500 font-mono-num">
                {totales.turnosCaja > 0 ? ((totales.turnosConFaltante / totales.turnosCaja) * 100).toFixed(1) : '0'}% de los turnos
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Faltantes brutos</div>
              <div className="text-lg font-bold text-[#DC2626] font-mono-num">{fmt(totales.faltantesCaja)}</div>
              <div className="text-[11px] text-slate-500 font-mono-num">Sobrantes: {fmt(totales.sobrantesCaja)}</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Tickets anulados sin PIN</div>
              <div className="text-lg font-bold text-[#D97706] font-mono-num">{totales.anulacionesCant.toLocaleString()}</div>
              <div className="text-[11px] text-slate-500 font-mono-num">Monto: {fmt(totales.anulacionesMonto)}</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Comparativo Turno AM vs PM</div>
              <div className="text-xs font-mono-num mt-1 space-y-0.5">
                {cajaCajeroYTurno.porTurno.map((t) => (
                  <div key={t.turno} className="flex justify-between">
                    <span>Turno {t.turno}:</span>
                    <strong className="text-[#DC2626]">{fmt(t.diferenciaNeta)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {cajaCajeroYTurno.porCajero.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-slate-700 mb-2">Faltantes y anulaciones por Cajero ({etiquetaPeriodo})</h3>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <th className="py-2 px-3 text-left font-semibold">Cajero</th>
                        <th className="py-2 px-2 text-right font-semibold">Turnos (Falt.)</th>
                        <th className="py-2 px-2 text-right font-semibold">Diferencia</th>
                        <th className="py-2 px-3 text-right font-semibold">Anulaciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {cajaCajeroYTurno.porCajero.map((c) => (
                        <tr key={c.cajero} className="hover:bg-slate-50">
                          <td className="py-2 px-3 font-semibold text-slate-900">{c.cajero}</td>
                          <td className="py-2 px-2 text-right font-mono-num">
                            {c.turnos} ({c.turnosConFaltante})
                          </td>
                          <td className={`py-2 px-2 text-right font-mono-num font-bold ${c.diferenciaNeta < 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'}`}>
                            {fmt(c.diferenciaNeta)}
                          </td>
                          <td className="py-2 px-3 text-right font-mono-num">
                            {c.anulacionesCant} ({fmt(c.anulacionesMonto)})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div>
              <h3 className="text-xs font-bold text-slate-700 mb-2">Detalle mensual de cierres ({etiquetaPeriodo})</h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-3 text-left font-semibold">Mes</th>
                      <th className="py-2 px-2 text-right font-semibold">Turnos</th>
                      <th className="py-2 px-2 text-right font-semibold">Dif. neta</th>
                      <th className="py-2 px-3 text-right font-semibold">Anulaciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mesesFiltrados.map((m) => (
                      <tr key={m.mesIndex} className="hover:bg-slate-50">
                        <td className="py-1.5 px-3 font-semibold text-slate-900">{m.mes}</td>
                        <td className="py-1.5 px-2 text-right font-mono-num">{m.turnosCaja}</td>
                        <td className="py-1.5 px-2 text-right font-mono-num font-bold text-[#DC2626]">{fmt(m.diferenciaNetaCaja)}</td>
                        <td className="py-1.5 px-3 text-right font-mono-num">
                          {m.anulacionesCantidad} ({fmt(m.anulacionesMonto)})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FUGA 4: TARJETAS */}
      {mostrar('tarjetas') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <CreditCard className="w-5 h-5 text-[#D37897]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  4. Fuga en Tarjetas: lotes sin depositar y alza silenciosa de comisión (2.82% → 3.50%)
                </h2>
                <p className="text-xs text-slate-600">
                  Datos cargados desde <code>liquidacion_tarjetas.csv</code> (365 lotes diarios).
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-xs text-slate-500">Diferencia vs esperado ({etiquetaPeriodo})</div>
              <div className="text-lg font-bold text-[#DC2626]">{fmt(totales.diferenciaTarjeta)}</div>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2 px-3 text-left font-semibold">Mes</th>
                  <th className="py-2 px-2 text-right font-semibold">Vendido POS</th>
                  <th className="py-2 px-2 text-right font-semibold">Comisión c/IVA</th>
                  <th className="py-2 px-2 text-right font-semibold">Tasa %</th>
                  <th className="py-2 px-2 text-right font-semibold">Depositado banco</th>
                  <th className="py-2 px-2 text-right font-semibold">Diferencia</th>
                  <th className="py-2 px-2 text-right font-semibold">Lotes sin dep.</th>
                  <th className="py-2 px-3 text-right font-semibold">Contracargos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mesesFiltrados.map((m) => (
                  <tr key={m.mesIndex} className="hover:bg-slate-50">
                    <td className="py-1.5 px-3 font-semibold text-slate-900">{m.mes}</td>
                    <td className="py-1.5 px-2 text-right font-mono-num">{fmt(m.tarjeta)}</td>
                    <td className="py-1.5 px-2 text-right font-mono-num">{fmt(m.comisionTarjetasConIva)}</td>
                    <td className={`py-1.5 px-2 text-right font-mono-num font-bold ${m.tasaComisionTarjeta > 3 ? 'text-[#DC2626]' : 'text-[#16A34A]'}`}>
                      {m.tasaComisionTarjeta.toFixed(2)}%
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono-num">{fmt(m.depositosTarjetaRecibidos)}</td>
                    <td className={`py-1.5 px-2 text-right font-mono-num font-bold ${m.diferenciaTarjeta < -200 ? 'text-[#DC2626]' : 'text-slate-700'}`}>
                      {fmt(m.diferenciaTarjeta)}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono-num font-bold text-[#DC2626]">
                      {m.lotesSinDeposito > 0 ? m.lotesSinDeposito : '-'}
                    </td>
                    <td className="py-1.5 px-3 text-right font-mono-num">{m.contracargos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* FUGA 5: FIADO */}
      {mostrar('fiado') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <Wallet className="w-5 h-5 text-[#457359]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  5. Fuga en Fiado (CxC): {clientesFiado.length} cuentas activas y casi la mitad con +90 días
                </h2>
                <p className="text-xs text-slate-600">
                  Cargado desde <code>cxc_antiguedad_mensual.csv</code> (corte Diciembre).
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-xs text-slate-500">Saldo total por cobrar (31 dic)</div>
              <div className="text-lg font-bold text-slate-900">{fmt(cxcTotales.saldoTotal)}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">0–30 días</div>
              <div className="text-lg font-bold text-[#16A34A] font-mono-num">{fmt(cxcTotales.d0_30)}</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">31–60 días</div>
              <div className="text-lg font-bold text-[#D97706] font-mono-num">{fmt(cxcTotales.d31_60)}</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">61–90 días</div>
              <div className="text-lg font-bold text-[#DC2626] font-mono-num">{fmt(cxcTotales.d61_90)}</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-slate-500">Más de 90 días</div>
              <div className="text-lg font-bold text-[#DC2626] font-mono-num">{fmt(cxcTotales.d90Plus)}</div>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-80 overflow-y-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2 px-3 text-left font-semibold">Cliente</th>
                  <th className="py-2 px-2 text-right font-semibold">0–30 d</th>
                  <th className="py-2 px-2 text-right font-semibold">31–60 d</th>
                  <th className="py-2 px-2 text-right font-semibold">61–90 d</th>
                  <th className="py-2 px-2 text-right font-semibold">+90 d</th>
                  <th className="py-2 px-2 text-right font-semibold">Saldo total</th>
                  <th className="py-2 px-3 text-left font-semibold">Estado POS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientesFiado.slice(0, 12).map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-900">{c.nombre}</td>
                    <td className="py-2 px-2 text-right font-mono-num">{fmtDec(c.d0_30)}</td>
                    <td className="py-2 px-2 text-right font-mono-num">{fmtDec(c.d31_60)}</td>
                    <td className="py-2 px-2 text-right font-mono-num">{fmtDec(c.d61_90)}</td>
                    <td className={`py-2 px-2 text-right font-mono-num font-bold ${c.d90Plus > 0 ? 'text-[#DC2626]' : 'text-slate-400'}`}>
                      {fmtDec(c.d90Plus)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono-num font-bold text-slate-900">{fmtDec(c.saldoTotal)}</td>
                    <td className="py-2 px-3">
                      {c.bloqueadoPos ? (
                        <span className="text-[#DC2626] font-semibold">Bloqueado en POS</span>
                      ) : (
                        <span className="text-[#16A34A] font-semibold">Al día</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* FUGA 6: PROVEEDORES */}
      {mostrar('proveedores') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <Truck className="w-5 h-5 text-[#457359]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  6. Fuga con Proveedores: recargos por mora, descuentos perdidos y recepción ciega
                </h2>
                <p className="text-xs text-slate-600">
                  Calculado desde <code>proveedores.csv</code>, <code>facturas_proveedor.csv</code>, <code>ordenes_y_recepciones.csv</code> y <code>pagos_proveedor.csv</code>.
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-xs text-slate-500">Recargos por mora ({etiquetaPeriodo})</div>
              <div className="text-lg font-bold text-[#DC2626]">{fmt(totales.recargosMora)}</div>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2 px-3 text-left font-semibold">Proveedor</th>
                  <th className="py-2 px-2 text-right font-semibold">Crédito</th>
                  <th className="py-2 px-2 text-right font-semibold">Compras año</th>
                  <th className="py-2 px-2 text-right font-semibold">Fact. mora</th>
                  <th className="py-2 px-2 text-right font-semibold">Recargos</th>
                  <th className="py-2 px-3 text-left font-semibold">Auditoría / Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {proveedores.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-900">
                      {p.id} · {p.nombre}
                    </td>
                    <td className="py-2 px-2 text-right font-mono-num">{p.creditoDias} d</td>
                    <td className="py-2 px-2 text-right font-mono-num">{fmt(p.comprasAnuales)}</td>
                    <td className="py-2 px-2 text-right font-mono-num">
                      {p.facturasConRecargo} / {p.facturas}
                    </td>
                    <td className={`py-2 px-2 text-right font-mono-num font-bold ${p.recargosMora > 0 ? 'text-[#DC2626]' : 'text-slate-400'}`}>
                      {fmt(p.recargosMora)}
                    </td>
                    <td className="py-2 px-3 text-slate-600">{p.observacionAuditoria}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 text-xs text-slate-700">
            <strong>Control 3-Way Match:</strong> Ejemplo <code>{ORDENES_3WAY_EJEMPLO[0].ocId}</code> ({ORDENES_3WAY_EJEMPLO[0].producto}) bloquea faltantes físicos antes de aprobar pago.
          </div>
        </section>
      )}

      {/* FUGA 7: PERSONAL Y LIQUIDACIÓN */}
      {mostrar('personal') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-[#D37897]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  7. Personal y Liquidación: incumplimiento de salario mínimo y caso Kevin Orellana (18-ago)
                </h2>
                <p className="text-xs text-slate-600">
                  Cargado desde <code>empleados.csv</code> y <code>planilla_mensual.csv</code>.
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-xs text-slate-500">Costo planilla ({etiquetaPeriodo})</div>
              <div className="text-lg font-bold text-slate-900">{fmt(totales.planilla)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-bold text-slate-700 mb-2">
                Plazas con incumplimiento o baja en 2025 (Mínimo Jun–Dic: $408.80)
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-3 text-left font-semibold">Empleado</th>
                      <th className="py-2 px-2 text-right font-semibold">Ene–Sep</th>
                      <th className="py-2 px-2 text-right font-semibold">Oct–Dic</th>
                      <th className="py-2 px-3 text-left font-semibold">Hallazgo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {empleados
                      .filter((e) => e.salarioPactadoEneSep < 408.8 || e.estado === 'Despedido')
                      .map((e) => (
                        <tr key={e.id} className="hover:bg-slate-50">
                          <td className="py-2 px-3">
                            <div className="font-semibold text-slate-900">{e.nombre}</div>
                            <div className="text-[11px] text-slate-500">{e.id} · {e.puesto}</div>
                          </td>
                          <td className="py-2 px-2 text-right font-mono-num">{fmtDec(e.salarioPactadoEneSep)}</td>
                          <td className="py-2 px-2 text-right font-mono-num">{fmtDec(e.salarioAjustadoOctDic)}</td>
                          <td className="py-2 px-3">
                            {e.estado === 'Despedido' ? (
                              <span className="text-[#DC2626] font-semibold">Baja 18-ago · Sin liquidación</span>
                            ) : (
                              <span className="text-[#D97706] font-semibold">
                                Bajo mínimo Jun–Sep (-{fmtDec(408.8 - e.salarioPactadoEneSep)}/mes)
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs">
              <h3 className="text-sm font-bold text-slate-900">
                Liquidación adeudada a Kevin Orellana (E08 · Despedido 18/08/2025)
              </h3>
              <p className="text-slate-600">
                Ingreso: <strong>14/03/2022</strong> · Salida: <strong>18/08/2025</strong> (3 años 5 meses) · Salario: <strong>$430.00</strong>.
              </p>
              <div className="space-y-1 border-t border-b border-slate-200 py-2">
                <div className="flex justify-between">
                  <span>Indemnización Art. 58 CT ($430 × 3.4167 años)</span>
                  <strong className="font-mono-num">$1,469.17</strong>
                </div>
                <div className="flex justify-between">
                  <span>Aguinaldo proporcional (19 d × 249/365 d)</span>
                  <strong className="font-mono-num">$185.78</strong>
                </div>
                <div className="flex justify-between">
                  <span>Vacación proporcional + 30% (5/12 de $279.50)</span>
                  <strong className="font-mono-num">$116.46</strong>
                </div>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#DC2626]">
                <span>Total liquidación estimada:</span>
                <span className="font-mono-num">$1,771.41</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FUGA 8: RESULTADO MENSUAL VS ESPERADO */}
      {mostrar('resultado') && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <TrendingDown className="w-5 h-5 text-[#457359]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  8. Resultado del Negocio: utilidad mensual real contra lo esperado (6%–8%)
                </h2>
                <p className="text-xs text-slate-600">
                  Valores sin IVA calculados dinámicamente al cruzar los CSVs de ventas, costo, mermas, planilla, gastos, tarjetas, caja y mora.
                </p>
              </div>
            </div>
            <div className="text-right font-mono-num">
              <div className="text-xs text-slate-500">Utilidad real ({etiquetaPeriodo})</div>
              <div className="text-lg font-bold text-[#457359]">
                {fmt(totales.utilidad)} ({margenNetoPct.toFixed(1)}%)
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2 px-3 text-left font-semibold">Mes</th>
                  <th className="py-2 px-2 text-right font-semibold">Ventas netas</th>
                  <th className="py-2 px-2 text-right font-semibold">Mermas s/IVA</th>
                  <th className="py-2 px-2 text-right font-semibold">Faltante caja</th>
                  <th className="py-2 px-2 text-right font-semibold">Mora prov.</th>
                  <th className="py-2 px-2 text-right font-semibold">Utilidad real</th>
                  <th className="py-2 px-2 text-right font-semibold">Esperado (6%)</th>
                  <th className="py-2 px-3 text-right font-semibold">Brecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mesesFiltrados.map((m) => {
                  const brecha = m.utilidadAntesImpuestos - m.utilidadEsperadaMin;
                  return (
                    <tr key={m.mesIndex} className="hover:bg-slate-50">
                      <td className="py-1.5 px-3 font-semibold text-slate-900">{m.mes}</td>
                      <td className="py-1.5 px-2 text-right font-mono-num">{fmt(m.ventasNetas)}</td>
                      <td className="py-1.5 px-2 text-right font-mono-num text-[#DC2626]">{fmt(-m.mermaRegistradaSinIva)}</td>
                      <td className="py-1.5 px-2 text-right font-mono-num text-[#DC2626]">{fmt(m.diferenciaNetaCaja)}</td>
                      <td className="py-1.5 px-2 text-right font-mono-num">{fmt(-m.recargosMoraProveedores)}</td>
                      <td className={`py-1.5 px-2 text-right font-mono-num font-bold ${m.utilidadAntesImpuestos < 0 ? 'text-[#DC2626]' : 'text-slate-900'}`}>
                        {fmt(m.utilidadAntesImpuestos)}
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono-num text-slate-600">{fmt(m.utilidadEsperadaMin)}</td>
                      <td className={`py-1.5 px-3 text-right font-mono-num font-bold ${brecha < 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'}`}>
                        {fmt(brecha)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 font-bold border-t border-slate-200">
                  <td className="py-2 px-3 text-slate-900">Total Periodo</td>
                  <td className="py-2 px-2 text-right font-mono-num">{fmt(totales.ventasNetas)}</td>
                  <td className="py-2 px-2 text-right font-mono-num text-[#DC2626]">{fmt(-totales.mermaSinIva)}</td>
                  <td className="py-2 px-2 text-right font-mono-num text-[#DC2626]">{fmt(totales.diferenciaCaja)}</td>
                  <td className="py-2 px-2 text-right font-mono-num">{fmt(-totales.recargosMora)}</td>
                  <td className="py-2 px-2 text-right font-mono-num text-[#457359]">{fmt(totales.utilidad)}</td>
                  <td className="py-2 px-2 text-right font-mono-num">{fmt(totales.utilidadEspMin)}</td>
                  <td className="py-2 px-3 text-right font-mono-num text-[#DC2626]">
                    {fmt(totales.utilidad - totales.utilidadEspMin)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
