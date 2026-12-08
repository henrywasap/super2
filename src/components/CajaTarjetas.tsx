import React, { useMemo, useState } from 'react';
import { RESUMEN_MENSUAL_2025 } from '../data/ceiba2025';
import { AlertTriangle, Banknote, CheckCircle2, CreditCard, Lock, Eye } from 'lucide-react';

interface RetiroGasto {
  id: string;
  hora: string;
  tipo: 'Retiro a caja fuerte' | 'Gasto menor';
  concepto: string;
  monto: number;
  autorizadoPor: string;
}

interface LoteTarjeta {
  loteId: string;
  fechaLote: string;
  ventaPos: number;
  tasaPactadaPct: number;
  depositoBanco: number;
  tasaCobradaRealPct: number;
  contracargo: number;
  estado: 'Conciliado' | 'Sin depósito (alerta)' | 'Tasa elevada (+0.68%)' | 'Contracargo';
}

interface CajaTarjetasProps {
  ventasEfectivoTurno: number;
  usuarioNombre: string;
}

const FONDO_FIJO = 150.0;

export const CajaTarjetas: React.FC<CajaTarjetasProps> = ({ ventasEfectivoTurno, usuarioNombre }) => {
  const [cajaSeleccionada, setCajaSeleccionada] = useState('Caja 1 · Turno Mañana');
  const [retiros, setRetiros] = useState<RetiroGasto[]>([
    {
      id: 'RET-01',
      hora: '10:30',
      tipo: 'Retiro a caja fuerte',
      concepto: 'Sobre sellado #14 (corte parcial mañana)',
      monto: 200,
      autorizadoPor: 'Gerente tienda'
    }
  ]);
  const [nuevoTipo, setNuevoTipo] = useState<RetiroGasto['tipo']>('Retiro a caja fuerte');
  const [nuevoConcepto, setNuevoConcepto] = useState('');
  const [nuevoMonto, setNuevoMonto] = useState('');

  // Denominaciones para conteo ciego
  const [b20, setB20] = useState(12);
  const [b10, setB10] = useState(14);
  const [b5, setB5] = useState(18);
  const [b1, setB1] = useState(25);
  const [monedas, setMonedas] = useState(15);
  const [cierreConfirmado, setCierreConfirmado] = useState(false);

  // Conciliación de Tarjetas
  const [lotes, setLotes] = useState<LoteTarjeta[]>([
    {
      loteId: 'LOT-2025-0218',
      fechaLote: '2025-02-18',
      ventaPos: 1585.0,
      tasaPactadaPct: 2.825,
      depositoBanco: 0,
      tasaCobradaRealPct: 0,
      contracargo: 0,
      estado: 'Sin depósito (alerta)'
    },
    {
      loteId: 'LOT-2025-0715',
      fechaLote: '2025-07-15',
      ventaPos: 1120.0,
      tasaPactadaPct: 2.825,
      depositoBanco: 1080.8,
      tasaCobradaRealPct: 3.5,
      contracargo: 0,
      estado: 'Tasa elevada (+0.68%)'
    },
    {
      loteId: 'LOT-2025-0822',
      fechaLote: '2025-08-22',
      ventaPos: 1206.0,
      tasaPactadaPct: 2.825,
      depositoBanco: 0,
      tasaCobradaRealPct: 0,
      contracargo: 0,
      estado: 'Sin depósito (alerta)'
    },
    {
      loteId: 'LOT-2025-1207',
      fechaLote: '2025-12-07',
      ventaPos: 1450.0,
      tasaPactadaPct: 2.825,
      depositoBanco: 1409.04,
      tasaCobradaRealPct: 2.825,
      contracargo: 0,
      estado: 'Conciliado'
    }
  ]);

  const [loteIdNuevo, setLoteIdNuevo] = useState('LOT-2025-1208');
  const [ventaPosNueva, setVentaPosNueva] = useState('1380');
  const [depositoNuevo, setDepositoNuevo] = useState('1331.70');

  const totalRetirosYGastos = useMemo(
    () => retiros.reduce((s, r) => s + r.monto, 0),
    [retiros]
  );

  const efectivoContadoCiego = useMemo(
    () => b20 * 20 + b10 * 10 + b5 * 5 + b1 * 1 + Number(monedas || 0),
    [b20, b10, b5, b1, monedas]
  );

  // Efectivo esperado: Fondo fijo ($150) + Ventas efectivo del turno (base demo $370 + ventas actuales) - Retiros/Gastos
  const ventasTurnoBase = 370 + ventasEfectivoTurno;
  const efectivoEsperado = Number((FONDO_FIJO + ventasTurnoBase - totalRetirosYGastos).toFixed(2));
  const diferenciaArqueo = Number((efectivoContadoCiego - efectivoEsperado).toFixed(2));

  const agregarRetiro = () => {
    const monto = Number(nuevoMonto || 0);
    if (!nuevoConcepto.trim() || monto <= 0) return;
    setRetiros((prev) => [
      {
        id: `RET-${Date.now().toString().slice(-4)}`,
        hora: new Date().toTimeString().slice(0, 5),
        tipo: nuevoTipo,
        concepto: nuevoConcepto.trim(),
        monto,
        autorizadoPor: usuarioNombre
      },
      ...prev
    ]);
    setNuevoConcepto('');
    setNuevoMonto('');
    setCierreConfirmado(false);
  };

  const conciliarNuevoLote = () => {
    const vPos = Number(ventaPosNueva || 0);
    const dep = Number(depositoNuevo || 0);
    if (!loteIdNuevo.trim() || vPos <= 0) return;
    const comision = vPos - dep;
    const tasaReal = vPos > 0 ? (comision / vPos) * 100 : 0;
    let estado: LoteTarjeta['estado'] = 'Conciliado';
    if (dep === 0) estado = 'Sin depósito (alerta)';
    else if (tasaReal > 2.95) estado = 'Tasa elevada (+0.68%)';

    setLotes((prev) => [
      {
        loteId: loteIdNuevo.trim(),
        fechaLote: '2025-12-08',
        ventaPos: vPos,
        tasaPactadaPct: 2.825,
        depositoBanco: dep,
        tasaCobradaRealPct: Number(tasaReal.toFixed(2)),
        contracargo: 0,
        estado
      },
      ...prev
    ]);
    setLoteIdNuevo(`LOT-2025-${Math.floor(1210 + Math.random() * 80)}`);
  };

  return (
    <div className="space-y-6">
      {/* Bloque 1: Arqueo Ciego de Caja */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <Banknote className="w-5 h-5 text-[#457359]" />
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Arqueo Ciego de Caja (Fondo Fijo $150.00 + Trazabilidad de Retiros)
              </h1>
              <p className="text-xs text-slate-600">
                El cajero ingresa sus billetes y monedas sin ver cuánto espera el sistema. El esperado solo se revela tras bloquear el conteo.
              </p>
            </div>
          </div>
          <select
            value={cajaSeleccionada}
            onChange={(e) => {
              setCajaSeleccionada(e.target.value);
              setCierreConfirmado(false);
            }}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
          >
            <option>Caja 1 · Turno Mañana</option>
            <option>Caja 2 · Turno Mañana</option>
            <option>Caja 3 · Turno Tarde</option>
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Izquierda: Retiros y gastos en tiempo real */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-slate-700">
              1. Retiros a caja fuerte y gastos menores (en tiempo real, cero cuadernos)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select
                value={nuevoTipo}
                onChange={(e) => setNuevoTipo(e.target.value as RetiroGasto['tipo'])}
                className="sm:col-span-4 h-9 px-2 rounded-lg border border-slate-200 text-xs bg-white"
              >
                <option value="Retiro a caja fuerte">Retiro a caja fuerte</option>
                <option value="Gasto menor">Gasto menor</option>
              </select>
              <input
                value={nuevoConcepto}
                onChange={(e) => setNuevoConcepto(e.target.value)}
                placeholder="Detalle / comprobante..."
                className="sm:col-span-4 h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="number"
                step="0.01"
                value={nuevoMonto}
                onChange={(e) => setNuevoMonto(e.target.value)}
                placeholder="$ Monto"
                className="sm:col-span-2 h-9 px-2 rounded-lg border border-slate-200 text-xs font-mono-num"
              />
              <button
                onClick={agregarRetiro}
                className="sm:col-span-2 h-9 rounded-lg bg-[#457359] text-white text-xs font-semibold cursor-pointer"
              >
                Anotar
              </button>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="py-2 px-3 text-left font-semibold">Hora</th>
                    <th className="py-2 px-2 text-left font-semibold">Tipo / Concepto</th>
                    <th className="py-2 px-3 text-right font-semibold">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {retiros.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 px-3 font-mono-num">{r.hora}</td>
                      <td className="py-2 px-2">
                        <div className="font-semibold text-slate-900">{r.tipo}</div>
                        <div className="text-[11px] text-slate-500">{r.concepto} · {r.autorizadoPor}</div>
                      </td>
                      <td className="py-2 px-3 text-right font-mono-num font-bold">${r.monto.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Derecha: Conteo Ciego por denominación */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-slate-700">
              2. Conteo físico ciego de efectivo en gaveta (Fondo fijo asignado: $150.00)
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {[
                { label: '$20', val: b20, set: setB20 },
                { label: '$10', val: b10, set: setB10 },
                { label: '$5', val: b5, set: setB5 },
                { label: '$1', val: b1, set: setB1 },
                { label: 'Monedas $', val: monedas, set: setMonedas }
              ].map((d) => (
                <div key={d.label} className="border border-slate-200 rounded-lg p-2">
                  <label className="text-[11px] font-semibold text-slate-500 block">{d.label}</label>
                  <input
                    type="number"
                    min={0}
                    disabled={cierreConfirmado}
                    value={d.val}
                    onChange={(e) => d.set(Math.max(0, Number(e.target.value || 0)))}
                    className="w-full h-8 mt-1 px-1.5 rounded border border-slate-200 text-xs font-mono-num font-bold"
                  />
                </div>
              ))}
            </div>

            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-600">Total contado por el cajero:</span>
                <strong className="font-mono-num text-sm text-slate-900">${efectivoContadoCiego.toFixed(2)}</strong>
              </div>

              {!cierreConfirmado ? (
                <div className="pt-2 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Lock className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>El efectivo esperado por el sistema está oculto hasta confirmar el conteo.</span>
                  </div>
                  <button
                    onClick={() => setCierreConfirmado(true)}
                    className="w-full h-10 rounded-lg bg-[#D37897] hover:bg-[#c06383] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    Bloquear Conteo y Revelar Diferencia
                  </button>
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span>Fondo fijo inicial:</span>
                    <span className="font-mono-num">${FONDO_FIJO.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>+ Ventas en efectivo del turno:</span>
                    <span className="font-mono-num">${ventasTurnoBase.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>- Retiros y gastos registrados:</span>
                    <span className="font-mono-num">-${totalRetirosYGastos.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                    <span>Efectivo esperado en sistema:</span>
                    <span className="font-mono-num">${efectivoEsperado.toFixed(2)}</span>
                  </div>
                  <div
                    className={`flex justify-between font-bold text-sm pt-1 ${
                      diferenciaArqueo < 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                    }`}
                  >
                    <span>Diferencia de arqueo ({cajaSeleccionada}):</span>
                    <span className="font-mono-num">
                      {diferenciaArqueo >= 0 ? `+$${diferenciaArqueo.toFixed(2)}` : `-$${Math.abs(diferenciaArqueo).toFixed(2)}`}
                    </span>
                  </div>
                  <button
                    onClick={() => setCierreConfirmado(false)}
                    className="mt-2 text-[11px] font-semibold text-slate-500 underline cursor-pointer"
                  >
                    Abrir nuevo turno de prueba
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bloque 2: Conciliación Bancaria de Tarjetas */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-[#D37897]" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Conciliación Automática de Tarjetas (Lote POS vs Depósito T+2 e IVA)
              </h2>
              <p className="text-xs text-slate-600">
                Detecta lotes que el banco nunca depositó (5 lotes = -$4,822 en 2025), contracargos (16) y alzas no autorizadas de comisión (2.82% → 3.50% desde julio).
              </p>
            </div>
          </div>
          <div className="text-xs font-mono-num text-slate-600">
            Total 2025: <strong>$349,396</strong> POS vs <strong>$332,348</strong> banco · Dif: <strong className="text-[#DC2626]">-$5,606</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end bg-slate-50 border border-slate-200 rounded-lg p-3">
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">ID Lote POS</label>
            <input
              value={loteIdNuevo}
              onChange={(e) => setLoteIdNuevo(e.target.value)}
              className="w-full h-9 px-2.5 rounded border border-slate-200 text-xs font-mono-num bg-white"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Vendido POS ($)</label>
            <input
              type="number"
              step="0.01"
              value={ventaPosNueva}
              onChange={(e) => setVentaPosNueva(e.target.value)}
              className="w-full h-9 px-2.5 rounded border border-slate-200 text-xs font-mono-num bg-white"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">Depositado en Banco ($)</label>
            <input
              type="number"
              step="0.01"
              value={depositoNuevo}
              onChange={(e) => setDepositoNuevo(e.target.value)}
              className="w-full h-9 px-2.5 rounded border border-slate-200 text-xs font-mono-num bg-white"
            />
          </div>
          <button
            onClick={conciliarNuevoLote}
            className="h-9 px-3 rounded bg-[#457359] text-white text-xs font-semibold cursor-pointer"
          >
            Conciliar Lote contra Banco
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th className="py-2 px-3 text-left font-semibold">Lote POS</th>
                <th className="py-2 px-2 text-left font-semibold">Fecha</th>
                <th className="py-2 px-2 text-right font-semibold">Vendido POS</th>
                <th className="py-2 px-2 text-right font-semibold">Esperado (2.825%)</th>
                <th className="py-2 px-2 text-right font-semibold">Depositado Banco</th>
                <th className="py-2 px-2 text-right font-semibold">Tasa real %</th>
                <th className="py-2 px-3 text-left font-semibold">Alerta de Auditoría</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lotes.map((l) => {
                const esperado = l.ventaPos * (1 - l.tasaPactadaPct / 100);
                return (
                  <tr key={l.loteId} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono-num font-bold">{l.loteId}</td>
                    <td className="py-2 px-2 font-mono-num">{l.fechaLote}</td>
                    <td className="py-2 px-2 text-right font-mono-num">${l.ventaPos.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right font-mono-num">${esperado.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right font-mono-num font-bold">${l.depositoBanco.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right font-mono-num">
                      {l.depositoBanco > 0 ? `${l.tasaCobradaRealPct.toFixed(2)}%` : '-'}
                    </td>
                    <td className="py-2 px-3">
                      {l.estado === 'Conciliado' ? (
                        <span className="text-[#16A34A] font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {l.estado}
                        </span>
                      ) : (
                        <span className="text-[#DC2626] font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {l.estado}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="text-xs text-slate-600">
          <strong>Resumen histórico 2025:</strong> En julio la tasa efectiva subió de{' '}
          <span className="font-mono-num font-bold">{RESUMEN_MENSUAL_2025[5].tasaComisionTarjeta.toFixed(2)}%</span> a{' '}
          <span className="font-mono-num font-bold text-[#DC2626]">{RESUMEN_MENSUAL_2025[6].tasaComisionTarjeta.toFixed(2)}%</span>{' '}
          sin alerta en el ERP antiguo, generando ~$1,330 de sobrecosto semestral.
        </div>
      </div>
    </div>
  );
};
