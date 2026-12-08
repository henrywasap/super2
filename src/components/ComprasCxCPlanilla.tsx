import React, { useMemo, useState } from 'react';
import {
  ClienteFiado,
  EMPLEADOS_2025,
  EmpleadoPlanilla,
  ORDENES_3WAY_EJEMPLO,
  PROVEEDORES_2025,
  ProveedorResumen
} from '../data/ceiba2025';
import { AlertTriangle, Calculator, CheckCircle2, FileCheck2, Users, Wallet } from 'lucide-react';

interface ComprasCxCPlanillaProps {
  clientesFiado: ClienteFiado[];
  proveedores?: ProveedorResumen[];
  empleados?: EmpleadoPlanilla[];
  onRegistrarAbonoFiado: (clienteId: string, monto: number) => void;
  onToggleBloqueoFiado: (clienteId: string) => void;
}

export const ComprasCxCPlanilla: React.FC<ComprasCxCPlanillaProps> = ({
  clientesFiado,
  proveedores = PROVEEDORES_2025,
  empleados = EMPLEADOS_2025,
  onRegistrarAbonoFiado,
  onToggleBloqueoFiado
}) => {
  const [subTab, setSubTab] = useState<'compras' | 'fiado' | 'planilla'>('compras');

  // 3-way match interactivo
  const [ordenes, setOrdenes] = useState(ORDENES_3WAY_EJEMPLO);
  const [ocSeleccionada, setOcSeleccionada] = useState(ORDENES_3WAY_EJEMPLO[0].ocId);
  const [cantFisicaRecibida, setCantFisicaRecibida] = useState(108);
  const [costoFacturaInput, setCostoFacturaInput] = useState('0.95');

  // Abono CxC
  const [abonoClienteId, setAbonoClienteId] = useState(clientesFiado[0]?.id ?? '');
  const [abonoMonto, setAbonoMonto] = useState('200');

  // Simulador Legal El Salvador (Planilla, Aguinaldo y Liquidación)
  const [salarioSim, setSalarioSim] = useState(430);
  const [aniosAntiguedad, setAniosAntiguedad] = useState(3);
  const [mesesFraccion, setMesesFraccion] = useState(5);
  const [diasDesdeDic, setDiasDesdeDic] = useState(249);
  const [salarioMinimoLegal] = useState(408.8);

  const ejecutar3WayMatch = () => {
    setOrdenes((prev) =>
      prev.map((o) => {
        if (o.ocId !== ocSeleccionada) return o;
        const cFact = Number(costoFacturaInput || o.costoUnitarioFactura);
        let estadoMatch = '3-Way Match OK';
        let nota = 'Coincide OC = Recepción Física = Factura. Autorizado ingreso y pago.';
        if (cantFisicaRecibida < o.cantFacturada) {
          const diff = o.cantFacturada - cantFisicaRecibida;
          estadoMatch = `Bloqueo físico (-${diff} u)`;
          nota = `Se ingresan solo ${cantFisicaRecibida} u físicas; se emite reclamo por ${diff} u faltantes ($${(diff * cFact).toFixed(2)}).`;
        } else if (cFact > o.costoUnitarioOC) {
          const pct = ((cFact - o.costoUnitarioOC) / o.costoUnitarioOC) * 100;
          estadoMatch = `Alza costo (+${pct.toFixed(1)}%)`;
          nota = `Factura excede costo pactado en OC ($${o.costoUnitarioOC.toFixed(2)} → $${cFact.toFixed(2)}). Requiere aprobación de Compras.`;
        }
        return {
          ...o,
          cantRecibidaFisica: cantFisicaRecibida,
          costoUnitarioFactura: cFact,
          estadoMatch,
          nota
        };
      })
    );
  };

  const calculosLaborales = useMemo(() => {
    const aniosTotales = aniosAntiguedad + mesesFraccion / 12;
    const indemnizacionArt58 = salarioSim * aniosTotales;
    let diasAguinaldo = 15;
    if (aniosAntiguedad >= 10) diasAguinaldo = 21;
    else if (aniosAntiguedad >= 3) diasAguinaldo = 19;
    const aguinaldoAnual = (salarioSim / 30) * diasAguinaldo;
    const aguinaldoProporcional = aguinaldoAnual * (diasDesdeDic / 365);
    const vacacionAnual = (salarioSim / 2) * 1.3;
    const vacacionProporcional = vacacionAnual * (mesesFraccion / 12);
    const totalLiquidacion = indemnizacionArt58 + aguinaldoProporcional + vacacionProporcional;
    const cumpleMinimo = salarioSim >= salarioMinimoLegal;
    return {
      indemnizacionArt58,
      diasAguinaldo,
      aguinaldoAnual,
      aguinaldoProporcional,
      vacacionProporcional,
      totalLiquidacion,
      cumpleMinimo
    };
  }, [salarioSim, aniosAntiguedad, mesesFraccion, diasDesdeDic, salarioMinimoLegal]);

  const totalSaldoFiado = clientesFiado.reduce((s, c) => s + c.saldoTotal, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200 rounded-xl p-5">
        <div>
          <p className="text-xs font-semibold text-[#457359]">
            Compras 3-Way Match · Cuentas por Cobrar (Fiado) · Planilla y Liquidación Legal
          </p>
          <h1 className="text-xl font-bold text-slate-900 mt-0.5">
            Controles de Proveedores, Crédito a Clientes y Cumplimiento Laboral
          </h1>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setSubTab('compras')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              subTab === 'compras' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Compras 3-Way Match
          </button>
          <button
            onClick={() => setSubTab('fiado')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              subTab === 'fiado' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Fiado / CxC (${Math.round(totalSaldoFiado).toLocaleString()})
          </button>
          <button
            onClick={() => setSubTab('planilla')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              subTab === 'planilla' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Planilla y Liquidación ({empleados.length})
          </button>
        </div>
      </div>

      {/* SUBTAB 1: COMPRAS 3-WAY MATCH */}
      {subTab === 'compras' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#457359]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Validación de Compras en Tres Vías (OC vs Recepción Física vs Factura)
                </h2>
                <p className="text-xs text-slate-600">
                  Reemplaza el ingreso ciego por factura. Si el bodeguero cuenta menos unidades o el proveedor sube el costo, el sistema bloquea la diferencia antes de pagar.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Orden de Compra</label>
                <select
                  value={ocSeleccionada}
                  onChange={(e) => {
                    const oc = ordenes.find((x) => x.ocId === e.target.value);
                    setOcSeleccionada(e.target.value);
                    if (oc) {
                      setCantFisicaRecibida(oc.cantRecibidaFisica);
                      setCostoFacturaInput(String(oc.costoUnitarioFactura));
                    }
                  }}
                  className="w-full h-9 px-2 rounded border border-slate-200 text-xs bg-white font-mono-num"
                >
                  {ordenes.map((o) => (
                    <option key={o.ocId} value={o.ocId}>
                      {o.ocId} · {o.proveedorId} ({o.producto.slice(0, 22)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Conteo físico real en bodega (u)
                </label>
                <input
                  type="number"
                  min={0}
                  value={cantFisicaRecibida}
                  onChange={(e) => setCantFisicaRecibida(Math.max(0, Number(e.target.value || 0)))}
                  className="w-full h-9 px-2.5 rounded border border-slate-200 text-xs font-mono-num bg-white"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                  Costo unitario en Factura ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={costoFacturaInput}
                  onChange={(e) => setCostoFacturaInput(e.target.value)}
                  className="w-full h-9 px-2.5 rounded border border-slate-200 text-xs font-mono-num bg-white"
                />
              </div>
              <button
                onClick={ejecutar3WayMatch}
                className="h-9 px-3 rounded bg-[#457359] text-white text-xs font-semibold cursor-pointer"
              >
                Ejecutar Cruce 3 Vías
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="py-2 px-3 text-left font-semibold">OC / Factura</th>
                    <th className="py-2 px-2 text-left font-semibold">Proveedor / Producto</th>
                    <th className="py-2 px-2 text-right font-semibold">OC / Físico / Fact.</th>
                    <th className="py-2 px-2 text-right font-semibold">Costo OC → Fact.</th>
                    <th className="py-2 px-2 text-left font-semibold">Descuento / Mora</th>
                    <th className="py-2 px-3 text-left font-semibold">Resultado 3-Way Match</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ordenes.map((o) => (
                    <tr key={o.ocId} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono-num">
                        <div className="font-bold text-slate-900">{o.ocId}</div>
                        <div className="text-[11px] text-slate-500">{o.facturaId}</div>
                      </td>
                      <td className="py-2 px-2">
                        <div className="font-semibold text-slate-900">{o.proveedorNombre}</div>
                        <div className="text-[11px] text-slate-500">{o.producto}</div>
                      </td>
                      <td className="py-2 px-2 text-right font-mono-num">
                        {o.cantOrdenada} / <strong>{o.cantRecibidaFisica}</strong> / {o.cantFacturada}
                      </td>
                      <td className="py-2 px-2 text-right font-mono-num">
                        ${o.costoUnitarioOC.toFixed(2)} → ${o.costoUnitarioFactura.toFixed(2)}
                      </td>
                      <td className="py-2 px-2 text-slate-700">{o.descuentoProntoPago}</td>
                      <td className="py-2 px-3">
                        <div
                          className={`font-semibold ${
                            o.estadoMatch === '3-Way Match OK' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                          }`}
                        >
                          {o.estadoMatch}
                        </div>
                        <div className="text-[11px] text-slate-500">{o.nota}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Agenda de Pagos y Descuentos de los {proveedores.length} Proveedores
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="py-2 px-3 text-left font-semibold">Proveedor</th>
                    <th className="py-2 px-2 text-right font-semibold">Crédito</th>
                    <th className="py-2 px-2 text-right font-semibold">Compras 2025</th>
                    <th className="py-2 px-2 text-right font-semibold">Mora 2025</th>
                    <th className="py-2 px-3 text-left font-semibold">Regla de Control ERP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {proveedores.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2 px-3 font-semibold">{p.id} · {p.nombre}</td>
                      <td className="py-2 px-2 text-right font-mono-num">{p.creditoDias} d</td>
                      <td className="py-2 px-2 text-right font-mono-num">${p.comprasAnuales.toLocaleString()}</td>
                      <td className="py-2 px-2 text-right font-mono-num text-[#DC2626] font-bold">
                        ${p.recargosMora.toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-slate-700">{p.descuentoProntoPago}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: FIADO / CXC */}
      {subTab === 'fiado' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
            <Wallet className="w-5 h-5 text-[#457359]" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Control de Fiado (CxC · {clientesFiado.length} cuentas): Límites, Antigüedad y Bloqueo en POS
              </h2>
              <p className="text-xs text-slate-600">
                Ningún cliente con facturas vencidas (+30 días) o por encima de su límite puede seguir sacando mercadería al fiado en caja.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-slate-50 border border-slate-200 rounded-lg p-3">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Registrar abono de cliente</label>
              <select
                value={abonoClienteId}
                onChange={(e) => setAbonoClienteId(e.target.value)}
                className="w-full h-9 px-2.5 rounded border border-slate-200 text-xs bg-white"
              >
                {clientesFiado.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} · Saldo ${c.saldoTotal.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">Monto abonado ($)</label>
              <input
                type="number"
                step="0.01"
                value={abonoMonto}
                onChange={(e) => setAbonoMonto(e.target.value)}
                className="w-full h-9 px-2.5 rounded border border-slate-200 text-xs font-mono-num bg-white"
              />
            </div>
            <button
              onClick={() => {
                const m = Number(abonoMonto || 0);
                if (m > 0) onRegistrarAbonoFiado(abonoClienteId, m);
              }}
              className="h-9 px-3 rounded bg-[#457359] text-white text-xs font-semibold cursor-pointer"
            >
              Aplicar Abono a Mora
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-[420px] overflow-y-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <th className="py-2 px-3 text-left font-semibold">Cliente</th>
                  <th className="py-2 px-2 text-right font-semibold">Límite</th>
                  <th className="py-2 px-2 text-right font-semibold">0–30 d</th>
                  <th className="py-2 px-2 text-right font-semibold">31–90 d</th>
                  <th className="py-2 px-2 text-right font-semibold">+90 d</th>
                  <th className="py-2 px-2 text-right font-semibold">Saldo total</th>
                  <th className="py-2 px-3 text-left font-semibold">Estado en POS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientesFiado.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-900">{c.nombre}</td>
                    <td className="py-2 px-2 text-right font-mono-num">${c.limiteCredito}</td>
                    <td className="py-2 px-2 text-right font-mono-num">${c.d0_30.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right font-mono-num">${(c.d31_60 + c.d61_90).toFixed(2)}</td>
                    <td className={`py-2 px-2 text-right font-mono-num font-bold ${c.d90Plus > 0 ? 'text-[#DC2626]' : 'text-slate-400'}`}>
                      ${c.d90Plus.toFixed(2)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono-num font-bold">${c.saldoTotal.toFixed(2)}</td>
                    <td className="py-2 px-3">
                      <button
                        onClick={() => onToggleBloqueoFiado(c.id)}
                        className={`text-xs font-semibold underline cursor-pointer ${
                          c.bloqueadoPos ? 'text-[#DC2626]' : 'text-[#16A34A]'
                        }`}
                      >
                        {c.bloqueadoPos ? 'Bloqueado en POS (Desbloquear)' : 'Habilitado (Bloquear)'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 3: PLANILLA, SALARIO MÍNIMO Y LIQUIDACIÓN */}
      {subTab === 'planilla' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
              <Calculator className="w-5 h-5 text-[#D37897]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Calculadora Legal de Salario Mínimo, Aguinaldo y Liquidación (Código de Trabajo El Salvador)
                </h2>
                <p className="text-xs text-slate-600">
                  Pre-cargada con el caso real de <strong>Kevin Orellana (E08)</strong>, despedido el 18/08/2025 (3 años 5 meses, salario $430/mes).
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Salario Mensual ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={salarioSim}
                  onChange={(e) => setSalarioSim(Number(e.target.value || 0))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Años completos</label>
                <input
                  type="number"
                  min={0}
                  value={aniosAntiguedad}
                  onChange={(e) => setAniosAntiguedad(Math.max(0, Number(e.target.value || 0)))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Meses adicionales</label>
                <input
                  type="number"
                  min={0}
                  max={11}
                  value={mesesFraccion}
                  onChange={(e) => setMesesFraccion(Math.min(11, Math.max(0, Number(e.target.value || 0))))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Días desde 12-dic (aguinaldo)</label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={diasDesdeDic}
                  onChange={(e) => setDiasDesdeDic(Math.min(365, Math.max(1, Number(e.target.value || 1))))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-mono-num"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-700">Validación Salario Mínimo ($408.80):</span>
                  {calculosLaborales.cumpleMinimo ? (
                    <span className="text-[#16A34A] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Cumple
                    </span>
                  ) : (
                    <span className="text-[#DC2626] font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Bajo el mínimo (-${(salarioMinimoLegal - salarioSim).toFixed(2)})
                    </span>
                  )}
                </div>
                <div className="flex justify-between">
                  <span>Indemnización por despido (Art. 58 CT):</span>
                  <strong className="font-mono-num">${calculosLaborales.indemnizacionArt58.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Aguinaldo anual completo ({calculosLaborales.diasAguinaldo} días Art. 198):</span>
                  <strong className="font-mono-num">${calculosLaborales.aguinaldoAnual.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Aguinaldo proporcional ({diasDesdeDic}/365 d):</span>
                  <strong className="font-mono-num">${calculosLaborales.aguinaldoProporcional.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Vacación proporcional (15 d + 30% recargo):</span>
                  <strong className="font-mono-num">${calculosLaborales.vacacionProporcional.toFixed(2)}</strong>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#DC2626] pt-2 border-t border-slate-200">
                  <span>Total Liquidación a Pagar:</span>
                  <span className="font-mono-num">${calculosLaborales.totalLiquidacion.toFixed(2)}</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 space-y-2 text-xs text-slate-700">
                <h3 className="font-bold text-slate-900">Reglas implementadas en Planilla:</h3>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Bloqueo automático de bajas laborales sin liquidación y carta de despido.</li>
                  <li>Alerta cuando el decreto de salario mínimo sube (ej. junio 2025: $365.00 → $408.80).</li>
                  <li>Validación de jornada ordinaria máxima (44 h/semana Art. 161 CT vs 48 h trabajadas).</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#457359]" />
              <h3 className="text-sm font-bold text-slate-900">Planilla Completa ({empleados.length} registros desde empleados.csv)</h3>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="py-2 px-3 text-left font-semibold">Empleado</th>
                    <th className="py-2 px-2 text-left font-semibold">Puesto / Área</th>
                    <th className="py-2 px-2 text-right font-semibold">Ingreso</th>
                    <th className="py-2 px-2 text-right font-semibold">Ene–Sep</th>
                    <th className="py-2 px-2 text-right font-semibold">Oct–Dic</th>
                    <th className="py-2 px-3 text-left font-semibold">Validación Legal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {empleados.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-semibold text-slate-900">
                        {e.id} · {e.nombre}
                      </td>
                      <td className="py-2 px-2 text-slate-600">{e.puesto} · {e.area}</td>
                      <td className="py-2 px-2 text-right font-mono-num">{e.fechaIngreso}</td>
                      <td className="py-2 px-2 text-right font-mono-num">${e.salarioPactadoEneSep.toFixed(2)}</td>
                      <td className="py-2 px-2 text-right font-mono-num">${e.salarioAjustadoOctDic.toFixed(2)}</td>
                      <td className="py-2 px-3">
                        {e.estado === 'Despedido' ? (
                          <span className="text-[#DC2626] font-semibold">Despido {e.fechaSalida} · Liquidación pendiente ($1,771.41)</span>
                        ) : e.salarioPactadoEneSep < 408.8 ? (
                          <span className="text-[#D97706] font-semibold">Atraso mínimo Jun–Sep (-${(408.8 - e.salarioPactadoEneSep).toFixed(2)}/mes)</span>
                        ) : (
                          <span className="text-[#16A34A] font-semibold">Conforme</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
