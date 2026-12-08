import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ClienteFiado, SkuCatalogo } from '../data/ceiba2025';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  PackageX,
  Plus,
  Printer,
  Receipt,
  Search,
  ShieldAlert,
  Trash2,
  Video,
  VideoOff,
  X
} from 'lucide-react';

export interface CartItem {
  sku: string;
  codigoBarras: string;
  nombre: string;
  categoria: string;
  ubicacionSala: string;
  loteId: string;
  fechaVencimiento: string;
  precio: number;
  cantidad: number;
}

export interface VentaPosRecord {
  idVenta: string;
  fecha: string;
  hora: string;
  cajero: string;
  caja: string;
  metodoPago: 'Efectivo' | 'Tarjeta' | 'Transferencia' | 'Billetera' | 'Fiado';
  clienteFiado?: string;
  total: number;
  recibido: number;
  cambio: number;
  estado: 'Completada' | 'Anulada';
  autorizadoPor?: string;
  motivoAnulacion?: string;
  items: CartItem[];
}

export interface QuiebreRegistrado {
  id: string;
  fecha: string;
  sku: string;
  nombre: string;
  ubicacionSala: string;
  unidadesSolicitadas: number;
  ventaPerdidaEstimada: number;
}

interface PosTerminalProps {
  productos: SkuCatalogo[];
  clientesFiado: ClienteFiado[];
  ventas: VentaPosRecord[];
  quiebres: QuiebreRegistrado[];
  usuarioNombre: string;
  onRegistrarVenta: (venta: VentaPosRecord) => void;
  onAnularVenta: (idVenta: string, supervisor: string, motivo: string) => void;
  onRegistrarQuiebre: (q: QuiebreRegistrado) => void;
}

const PIN_SUPERVISOR = '2025';

export const PosTerminal: React.FC<PosTerminalProps> = ({
  productos,
  clientesFiado,
  ventas,
  quiebres,
  usuarioNombre,
  onRegistrarVenta,
  onAnularVenta,
  onRegistrarQuiebre
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [carrito, setCarrito] = useState<CartItem[]>([]);
  const [metodoPago, setMetodoPago] = useState<VentaPosRecord['metodoPago']>('Efectivo');
  const [clienteFiadoId, setClienteFiadoId] = useState(clientesFiado[0]?.id ?? '');
  const [montoRecibido, setMontoRecibido] = useState('');
  const [cajaActiva, setCajaActiva] = useState('Caja 1');
  const [alertaPos, setAlertaPos] = useState<string | null>(null);
  const [ticketModal, setTicketModal] = useState<VentaPosRecord | null>(null);

  // Modal de anulación con PIN de supervisor
  const [anulacionTarget, setAnulacionTarget] = useState<VentaPosRecord | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [motivoAnulacion, setMotivoAnulacion] = useState('');

  // Modal de quiebre (venta no realizada)
  const [quiebreSku, setQuiebreSku] = useState(productos[0]?.sku ?? '');
  const [quiebreUnidades, setQuiebreUnidades] = useState(1);

  // Escáner de código de barras con cámara e imagen (html5-qrcode)
  const [scannerActivo, setScannerActivo] = useState(false);
  const [ultimoCodigoLeido, setUltimoCodigoLeido] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const ultimoScanTsRef = useRef<{ code: string; ts: number }>({ code: '', ts: 0 });
  const productosRef = useRef(productos);
  productosRef.current = productos;

  const hoyISO = '2025-12-08';

  const beep = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      osc.frequency.value = 1000;
      osc.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close().catch(() => {});
      }, 120);
    } catch {
      // Silenciar si el navegador bloquea audio sin gesto previo
    }
  };

  const procesarCodigoEscaneado = (codigoRaw: string) => {
    const codigo = codigoRaw.trim();
    const ahora = Date.now();
    if (
      ultimoScanTsRef.current.code === codigo &&
      ahora - ultimoScanTsRef.current.ts < 1400
    ) {
      return;
    }
    ultimoScanTsRef.current = { code: codigo, ts: ahora };
    setUltimoCodigoLeido(codigo);
    setBusqueda(codigo);

    const q = codigo.toLowerCase();
    const match = productosRef.current.find(
      (p) => p.codigoBarras.toLowerCase() === q || p.sku.toLowerCase() === q
    );
    if (match) {
      agregarProducto(match);
      beep();
    } else {
      setAlertaPos(`Código escaneado "${codigo}" no encontrado en el catálogo.`);
    }
  };

  const iniciarScanner = async () => {
    if (scannerActivo) return;
    setAlertaPos(null);
    try {
      const instance = new Html5Qrcode('pos-barcode-reader');
      scannerRef.current = instance;
      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 140 } },
        (decodedText) => procesarCodigoEscaneado(decodedText),
        () => {}
      );
      setScannerActivo(true);
    } catch (err) {
      console.error(err);
      setAlertaPos(
        'No se pudo iniciar la cámara. Verifica los permisos de cámara del navegador o usa HTTPS / localhost (también puedes escanear desde una imagen).'
      );
    }
  };

  const detenerScanner = async () => {
    try {
      if (scannerRef.current && scannerActivo) {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setScannerActivo(false);
    }
  };

  const escanearDesdeImagen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAlertaPos(null);
    try {
      const instance = scannerRef.current ?? new Html5Qrcode('pos-barcode-reader');
      scannerRef.current = instance;
      const resultado = await instance.scanFile(file, true);
      procesarCodigoEscaneado(resultado);
    } catch (err) {
      console.error(err);
      setAlertaPos('No se detectó ningún código de barras válido en la imagen seleccionada.');
    } finally {
      e.target.value = '';
    }
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .then(() => scannerRef.current?.clear())
          .catch(() => {});
      }
    };
  }, []);

  const seleccionFefo = (prod: SkuCatalogo) => {
    const ordenados = [...prod.lotes]
      .filter((l) => l.cantidad > 0)
      .sort((a, b) => a.fechaVencimiento.localeCompare(b.fechaVencimiento));
    const vigente = ordenados.find((l) => l.fechaVencimiento >= hoyISO);
    if (vigente) return { lote: vigente, vencido: false };
    if (ordenados.length > 0) return { lote: ordenados[0], vencido: true };
    return {
      lote: {
        loteId: 'SIN-LOTE',
        cantidad: prod.stockActual,
        fechaIngreso: hoyISO,
        fechaVencimiento: '2026-12-31',
        ubicacion: `${prod.ubicacionSala}-${prod.nivelSala}`
      },
      vencido: false
    };
  };

  const agregarProducto = (prod: SkuCatalogo) => {
    setAlertaPos(null);
    if (prod.stockActual <= 0) {
      setAlertaPos(`Sin existencia física de ${prod.nombre}. Regístralo como "Venta no realizada" abajo para medir el quiebre.`);
      return;
    }

    const { lote, vencido } = seleccionFefo(prod);
    if (vencido) {
      setAlertaPos(
        `BLOQUEO FEFO: El único lote disponible (${lote.loteId}) de "${prod.nombre}" venció el ${lote.fechaVencimiento}. Retíralo a Merma por Vencimiento.`
      );
      return;
    }

    setCarrito((prev) => {
      const idx = prev.findIndex((i) => i.sku === prod.sku);
      if (idx >= 0) {
        if (prev[idx].cantidad >= prod.stockActual) {
          setAlertaPos(`Stock máximo alcanzado (${prod.stockActual} u) para ${prod.nombre}.`);
          return prev;
        }
        const copia = [...prev];
        copia[idx] = { ...copia[idx], cantidad: copia[idx].cantidad + 1 };
        return copia;
      }
      return [
        ...prev,
        {
          sku: prod.sku,
          codigoBarras: prod.codigoBarras,
          nombre: prod.nombre,
          categoria: prod.categoria,
          ubicacionSala: `${prod.ubicacionSala}-${prod.nivelSala}`,
          loteId: lote.loteId,
          fechaVencimiento: lote.fechaVencimiento,
          precio: prod.precioVenta,
          cantidad: 1
        }
      ];
    });
    setBusqueda('');
  };

  const buscarYAgregar = () => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return;
    const match = productos.find(
      (p) =>
        p.sku.toLowerCase() === q ||
        p.codigoBarras.toLowerCase() === q ||
        p.nombre.toLowerCase().includes(q)
    );
    if (!match) {
      setAlertaPos(`No se encontró ningún SKU o código de barras que coincida con "${busqueda}".`);
      return;
    }
    agregarProducto(match);
  };

  const sugerencias = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return productos.slice(0, 6);
    return productos
      .filter(
        (p) =>
          p.sku.toLowerCase().includes(q) ||
          p.codigoBarras.includes(q) ||
          p.nombre.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [busqueda, productos]);

  const totalCarrito = useMemo(
    () => carrito.reduce((sum, i) => sum + i.precio * i.cantidad, 0),
    [carrito]
  );

  const clienteSeleccionado = clientesFiado.find((c) => c.id === clienteFiadoId);

  const vuelto = useMemo(() => {
    const rec = Number(montoRecibido || 0);
    return Math.max(0, rec - totalCarrito);
  }, [montoRecibido, totalCarrito]);

  const finalizarVenta = () => {
    if (carrito.length === 0) {
      setAlertaPos('Agrega al menos un producto al carrito.');
      return;
    }

    if (metodoPago === 'Fiado' && clienteSeleccionado) {
      if (clienteSeleccionado.bloqueadoPos || clienteSeleccionado.d90Plus > 0 || clienteSeleccionado.d31_60 > 0) {
        setAlertaPos(
          `CRÉDITO BLOQUEADO: ${clienteSeleccionado.nombre} tiene saldo vencido ($${clienteSeleccionado.saldoTotal.toFixed(2)}, +90d: $${clienteSeleccionado.d90Plus}). Requiere abono antes de fiar.`
        );
        return;
      }
      if (clienteSeleccionado.saldoTotal + totalCarrito > clienteSeleccionado.limiteCredito) {
        setAlertaPos(
          `LÍMITE EXCEDIDO: El saldo de ${clienteSeleccionado.nombre} superaría su límite de $${clienteSeleccionado.limiteCredito}.`
        );
        return;
      }
    }

    const recibido =
      metodoPago === 'Efectivo'
        ? Number(montoRecibido === '' ? totalCarrito : montoRecibido)
        : totalCarrito;

    if (metodoPago === 'Efectivo' && recibido < totalCarrito) {
      setAlertaPos(`Monto recibido ($${recibido.toFixed(2)}) insuficiente para cubrir $${totalCarrito.toFixed(2)}.`);
      return;
    }

    const ahora = new Date();
    const nuevaVenta: VentaPosRecord = {
      idVenta: `V-${ahora.getTime().toString().slice(-6)}`,
      fecha: hoyISO,
      hora: ahora.toTimeString().slice(0, 8),
      cajero: usuarioNombre,
      caja: cajaActiva,
      metodoPago,
      clienteFiado: metodoPago === 'Fiado' ? clienteSeleccionado?.nombre : undefined,
      total: Number(totalCarrito.toFixed(2)),
      recibido: Number(recibido.toFixed(2)),
      cambio: Number(Math.max(0, recibido - totalCarrito).toFixed(2)),
      estado: 'Completada',
      items: carrito
    };

    onRegistrarVenta(nuevaVenta);
    setTicketModal(nuevaVenta);
    setCarrito([]);
    setMontoRecibido('');
    setAlertaPos(null);
  };

  const confirmarAnulacion = () => {
    if (!anulacionTarget) return;
    if (pinInput.trim() !== PIN_SUPERVISOR) {
      setAlertaPos('PIN de supervisor incorrecto (PIN demo: 2025). Anulación rechazada.');
      return;
    }
    if (!motivoAnulacion.trim()) {
      setAlertaPos('Debes indicar el motivo de la anulación.');
      return;
    }
    onAnularVenta(anulacionTarget.idVenta, 'Gerente / Supervisor (PIN verificado)', motivoAnulacion.trim());
    setAnulacionTarget(null);
    setPinInput('');
    setMotivoAnulacion('');
    setAlertaPos(null);
  };

  const registrarFaltaGondola = () => {
    const prod = productos.find((p) => p.sku === quiebreSku);
    if (!prod || quiebreUnidades <= 0) return;
    onRegistrarQuiebre({
      id: `Q-${Date.now().toString().slice(-5)}`,
      fecha: hoyISO,
      sku: prod.sku,
      nombre: prod.nombre,
      ubicacionSala: `${prod.ubicacionSala}-${prod.nivelSala}`,
      unidadesSolicitadas: quiebreUnidades,
      ventaPerdidaEstimada: Number((prod.precioVenta * quiebreUnidades).toFixed(2))
    });
    setQuiebreUnidades(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200 rounded-xl p-5">
        <div>
          <p className="text-xs font-semibold text-[#457359]">
            Punto de Venta con Control FEFO · Límite de Fiado · Anulación Supervisada
          </p>
          <h1 className="text-xl font-bold text-slate-900 mt-0.5">Terminal POS de Caja</h1>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">Estación:</label>
          <select
            value={cajaActiva}
            onChange={(e) => setCajaActiva(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
          >
            <option>Caja 1</option>
            <option>Caja 2</option>
            <option>Caja 3</option>
          </select>
        </div>
      </div>

      {alertaPos && (
        <div className="flex items-center justify-between gap-3 bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] rounded-xl px-4 py-3 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{alertaPos}</span>
          </div>
          <button onClick={() => setAlertaPos(null)} className="p-1 hover:bg-white/60 rounded cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Búsqueda + Escáner Cámara + Carrito */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="border-2 border-dashed border-[#E09FB3] bg-[#F4F6F9] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#457359]">
                  <Camera className="w-4 h-4 text-[#D37897]" />
                  <span>Lectura de Código de Barras con Cámara o Imagen</span>
                </div>
                {ultimoCodigoLeido && (
                  <span className="text-[11px] font-mono-num text-slate-600">
                    Último leído: <strong>{ultimoCodigoLeido}</strong>
                  </span>
                )}
              </div>

              <div
                id="pos-barcode-reader"
                className={`w-full rounded-lg overflow-hidden bg-slate-900 ${
                  scannerActivo ? 'min-h-[220px]' : 'h-0'
                }`}
              />

              <div className="flex flex-wrap items-center gap-2">
                {!scannerActivo ? (
                  <button
                    type="button"
                    onClick={iniciarScanner}
                    className="h-9 px-3.5 rounded-lg bg-[#457359] hover:bg-[#365c47] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Video className="w-4 h-4" />
                    Activar Cámara
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={detenerScanner}
                    className="h-9 px-3.5 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <VideoOff className="w-4 h-4" />
                    Detener Cámara
                  </button>
                )}

                <label className="h-9 px-3.5 rounded-lg bg-[#FDF4F6] border border-[#F9DEE5] text-[#1E293B] text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#F9DEE5]">
                  <ImageIcon className="w-4 h-4 text-[#D37897]" />
                  Escanear desde Imagen
                  <input
                    type="file"
                    accept="image/*"
                    onChange={escanearDesdeImagen}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && buscarYAgregar()}
                  placeholder="Escanea código de barras, escribe SKU (ej. SKU-0166) o nombre..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#D37897]"
                />
              </div>
              <button
                onClick={buscarYAgregar}
                className="h-10 px-4 rounded-lg bg-[#457359] hover:bg-[#365c47] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Agregar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {sugerencias.map((p) => {
                const { lote, vencido } = seleccionFefo(p);
                return (
                  <button
                    key={p.sku}
                    onClick={() => agregarProducto(p)}
                    className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-[#457359] hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-500">
                      <span>{p.sku} · {p.ubicacionSala}-{p.nivelSala}</span>
                      <span className="font-bold text-[#457359]">${p.precioVenta.toFixed(2)}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900 truncate mt-0.5">{p.nombre}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono-num">
                      Stock: {p.stockActual} · {vencido ? 'Lote vencido' : `FEFO ${lote.fechaVencimiento}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3">Carrito de Venta (despacho FEFO automático)</h2>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#F9DEE5] text-slate-800">
                    <th className="py-2 px-3 text-left font-bold">Producto</th>
                    <th className="py-2 px-2 text-left font-bold">Lote FEFO / Vence</th>
                    <th className="py-2 px-2 text-center font-bold">Cant.</th>
                    <th className="py-2 px-2 text-right font-bold">P.U.</th>
                    <th className="py-2 px-3 text-right font-bold">Subtotal</th>
                    <th className="py-2 px-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {carrito.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        Carrito vacío. Selecciona o escanea un producto arriba.
                      </td>
                    </tr>
                  ) : (
                    carrito.map((item) => (
                      <tr key={item.sku}>
                        <td className="py-2 px-3">
                          <div className="font-semibold text-slate-900">{item.nombre}</div>
                          <div className="text-[11px] text-slate-500">
                            {item.sku} · {item.ubicacionSala}
                          </div>
                        </td>
                        <td className="py-2 px-2 font-mono-num text-[11px]">
                          <div>{item.loteId}</div>
                          <div className="text-[#457359]">Vence: {item.fechaVencimiento}</div>
                        </td>
                        <td className="py-2 px-2 text-center">
                          <input
                            type="number"
                            min={1}
                            value={item.cantidad}
                            onChange={(e) => {
                              const val = Math.max(1, Number(e.target.value || 1));
                              setCarrito((prev) =>
                                prev.map((c) => (c.sku === item.sku ? { ...c, cantidad: val } : c))
                              );
                            }}
                            className="w-14 h-8 text-center border border-slate-200 rounded font-mono-num font-bold"
                          />
                        </td>
                        <td className="py-2 px-2 text-right font-mono-num">${item.precio.toFixed(2)}</td>
                        <td className="py-2 px-3 text-right font-mono-num font-bold">
                          ${(item.precio * item.cantidad).toFixed(2)}
                        </td>
                        <td className="py-2 px-2 text-right">
                          <button
                            onClick={() => setCarrito((prev) => prev.filter((c) => c.sku !== item.sku))}
                            className="p-1 text-[#DC2626] hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Registro rápido de Venta No Realizada (Quiebre en Góndola) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <PackageX className="w-4 h-4 text-[#D97706]" />
              <h3 className="text-sm font-bold text-slate-900">
                Registrar "Venta No Realizada" (cliente buscó producto y la góndola estaba vacía)
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
              <div className="sm:col-span-7">
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Producto solicitado</label>
                <select
                  value={quiebreSku}
                  onChange={(e) => setQuiebreSku(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs bg-white"
                >
                  {productos.map((p) => (
                    <option key={p.sku} value={p.sku}>
                      {p.sku} · {p.nombre} ({p.ubicacionSala}-{p.nivelSala})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Unidades</label>
                <input
                  type="number"
                  min={1}
                  value={quiebreUnidades}
                  onChange={(e) => setQuiebreUnidades(Math.max(1, Number(e.target.value || 1)))}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div className="sm:col-span-3">
                <button
                  onClick={registrarFaltaGondola}
                  className="w-full h-9 px-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#D97706] text-xs font-bold hover:bg-[#FEF3C7] cursor-pointer"
                >
                  Reportar Quiebre
                </button>
              </div>
            </div>
            {quiebres.length > 0 && (
              <div className="text-xs text-slate-600 pt-1 font-mono-num">
                Último quiebre reportado hoy: <strong>{quiebres[0].nombre}</strong> ({quiebres[0].unidadesSolicitadas} u · ${quiebres[0].ventaPerdidaEstimada.toFixed(2)} perdidos).
              </div>
            )}
          </div>
        </div>

        {/* Panel de Cobro + Últimos Tickets con Anulación Supervisada */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="bg-[#457359] text-white rounded-xl p-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-90">Total a Pagar</span>
              <span className="text-2xl font-extrabold font-mono-num">${totalCarrito.toFixed(2)}</span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Método de Pago</label>
              <select
                value={metodoPago}
                onChange={(e) => setMetodoPago(e.target.value as VentaPosRecord['metodoPago'])}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white"
              >
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta">Tarjeta (lote POS)</option>
                <option value="Transferencia">Transferencia</option>
                <option value="Billetera">Billetera digital</option>
                <option value="Fiado">Fiado (Cuentas por Cobrar)</option>
              </select>
            </div>

            {metodoPago === 'Fiado' && (
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">Cliente autorizado</label>
                <select
                  value={clienteFiadoId}
                  onChange={(e) => setClienteFiadoId(e.target.value)}
                  className="w-full h-9 px-2 rounded border border-slate-200 text-xs bg-white"
                >
                  {clientesFiado.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} · Saldo ${c.saldoTotal} {c.bloqueadoPos ? '(BLOQUEADO)' : ''}
                    </option>
                  ))}
                </select>
                {clienteSeleccionado && (
                  <div className="text-[11px] font-mono-num text-slate-600">
                    Límite: ${clienteSeleccionado.limiteCredito} · Mora +90d:{' '}
                    <strong className={clienteSeleccionado.d90Plus > 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'}>
                      ${clienteSeleccionado.d90Plus}
                    </strong>
                  </div>
                )}
              </div>
            )}

            {metodoPago === 'Efectivo' && (
              <>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">Monto Recibido ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={montoRecibido}
                    onChange={(e) => setMontoRecibido(e.target.value)}
                    placeholder={totalCarrito.toFixed(2)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono-num"
                  />
                </div>
                <div className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2.5 bg-slate-50">
                  <span className="text-xs font-semibold text-slate-600">Vuelto a entregar:</span>
                  <strong className="text-base font-bold text-[#457359] font-mono-num">${vuelto.toFixed(2)}</strong>
                </div>
              </>
            )}

            <button
              onClick={finalizarVenta}
              className="w-full h-11 rounded-xl bg-[#D37897] hover:bg-[#c06383] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Receipt className="w-4 h-4" />
              Finalizar Venta y Emitir Ticket
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Tickets recientes (Anulación con PIN)</h3>
              <span className="text-[11px] font-mono-num text-slate-500">PIN: 2025</span>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {ventas.slice(0, 6).map((v) => (
                <div key={v.idVenta} className="border border-slate-200 rounded-lg p-2.5 text-xs space-y-1">
                  <div className="flex items-center justify-between font-mono-num">
                    <strong className="text-slate-900">{v.idVenta} · {v.caja}</strong>
                    <span className={v.estado === 'Anulada' ? 'text-[#DC2626] font-bold' : 'text-[#457359] font-bold'}>
                      ${v.total.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {v.hora} · {v.metodoPago} · {v.estado}
                    {v.autorizadoPor ? ` · Aut: ${v.autorizadoPor}` : ''}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => setTicketModal(v)}
                      className="px-2 py-1 rounded border border-slate-200 text-[11px] font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      Ver ticket
                    </button>
                    {v.estado === 'Completada' && (
                      <button
                        onClick={() => setAnulacionTarget(v)}
                        className="px-2 py-1 rounded border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] text-[11px] font-semibold hover:bg-red-100 cursor-pointer flex items-center gap-1"
                      >
                        <ShieldAlert className="w-3 h-3" />
                        Anular (PIN)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Ticket */}
      {ticketModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#457359]" />
                Comprobante {ticketModal.idVenta}
              </h3>
              <button onClick={() => setTicketModal(null)} className="p-1 text-slate-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="font-mono-num text-xs bg-[#FFFDF8] border border-dashed border-slate-300 rounded-lg p-4 space-y-2">
              <div className="text-center font-bold">SÚPER LA CEIBA · {ticketModal.caja}</div>
              <div className="text-center text-[11px] text-slate-500">
                {ticketModal.fecha} {ticketModal.hora} · Cajero: {ticketModal.cajero}
              </div>
              <div className="border-t border-dashed border-slate-300 my-2" />
              {ticketModal.items.map((it) => (
                <div key={it.sku} className="flex justify-between">
                  <span>
                    {it.cantidad}x {it.nombre.slice(0, 24)} ({it.loteId})
                  </span>
                  <span>${(it.precio * it.cantidad).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t border-dashed border-slate-300 my-2" />
              <div className="flex justify-between font-bold text-sm">
                <span>TOTAL ({ticketModal.metodoPago}):</span>
                <span>${ticketModal.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>RECIBIDO / VUELTO:</span>
                <span>
                  ${ticketModal.recibido.toFixed(2)} / ${ticketModal.cambio.toFixed(2)}
                </span>
              </div>
            </div>
            <div className="flex gap-2 justify-end no-print">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-[#457359] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir
              </button>
              <button
                onClick={() => setTicketModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Anulación con Supervisor PIN */}
      {anulacionTarget && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 border border-slate-200">
            <h3 className="text-sm font-bold text-[#DC2626] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              Autorización de Anulación ({anulacionTarget.idVenta})
            </h3>
            <p className="text-xs text-slate-600">
              Para evitar el fraude de anulaciones sin control ($7,711 en 2025), el cajero no puede anular tickets sin PIN de supervisor.
            </p>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">PIN Supervisor (2025)</label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-sm font-mono-num"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Motivo de anulación</label>
              <input
                value={motivoAnulacion}
                onChange={(e) => setMotivoAnulacion(e.target.value)}
                placeholder="Ej. Error de digitación, cliente desistió"
                className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAnulacionTarget(null)}
                className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarAnulacion}
                className="px-4 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
              >
                Autorizar Anulación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
