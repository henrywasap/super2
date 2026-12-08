import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CATEGORIAS_2025,
  CATALOGO_SKUS_CLAVE,
  CLIENTES_FIADO_2025,
  ClienteFiado,
  EMPLEADOS_2025,
  PROVEEDORES_2025,
  RESUMEN_MENSUAL_2025,
  SkuCatalogo
} from './data/ceiba2025';
import { CeibaCsvBundle, cargarBundleCsvInicial } from './utils/csvLoader';
import {
  buildCategoriasFromCsv,
  buildClientesFiadoFromCsv,
  buildDesgloseCajaPorCajeroYTurno,
  buildEmpleadosFromCsv,
  buildProductosFromCsv,
  buildProveedoresFromCsv,
  buildResumenMensualFromCsv
} from './utils/ceibaAnalytics';
import { DashboardFugas } from './components/DashboardFugas';
import { PosTerminal, QuiebreRegistrado, VentaPosRecord } from './components/PosTerminal';
import { MapaUbicaciones } from './components/MapaUbicaciones';
import { InventarioFefo, MermaRegistro } from './components/InventarioFefo';
import { CajaTarjetas } from './components/CajaTarjetas';
import { ComprasCxCPlanilla } from './components/ComprasCxCPlanilla';
import { CargaDatosModelo } from './components/CargaDatosModelo';
import { LoginScreen, RolAcceso, UsuarioSesion } from './components/LoginScreen';
import {
  BarChart3,
  Boxes,
  CreditCard,
  Database,
  FileCheck2,
  LogOut,
  MapPin,
  ShoppingCart,
  Store
} from 'lucide-react';

type VistaId =
  | 'fugas'
  | 'pos'
  | 'ubicaciones'
  | 'inventario'
  | 'caja'
  | 'compras'
  | 'datos';

const SESSION_KEY = 'ceiba_sesion_usuario';

export function App() {
  const [sesion, setSesion] = useState<UsuarioSesion | null>(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as UsuarioSesion) : null;
    } catch {
      return null;
    }
  });
  const [vista, setVista] = useState<VistaId>('fugas');

  const [csvBundle, setCsvBundle] = useState<CeibaCsvBundle | null>(null);
  const [cargandoCsv, setCargandoCsv] = useState(true);

  const [productos, setProductos] = useState<SkuCatalogo[]>(CATALOGO_SKUS_CLAVE);
  const [clientesFiado, setClientesFiado] = useState<ClienteFiado[]>(CLIENTES_FIADO_2025);

  const aplicarBundleDerivado = useCallback((bundle: CeibaCsvBundle) => {
    const prods = buildProductosFromCsv(bundle);
    if (prods.length > 0) setProductos(prods);
    const cxc = buildClientesFiadoFromCsv(bundle);
    if (cxc.length > 0) setClientesFiado(cxc);
  }, []);

  const cargarCsvOriginales = useCallback(async () => {
    setCargandoCsv(true);
    try {
      const bundle = await cargarBundleCsvInicial();
      setCsvBundle(bundle);
      aplicarBundleDerivado(bundle);
    } finally {
      setCargandoCsv(false);
    }
  }, [aplicarBundleDerivado]);

  useEffect(() => {
    cargarCsvOriginales();
  }, [cargarCsvOriginales]);

  const handleActualizarBundle = (
    actualizacion: Partial<CeibaCsvBundle>,
    metaUpdate: Record<string, { rows: number; lastUpdated: string; status: 'cargado' | 'error' }>
  ) => {
    setCsvBundle((prev) => {
      if (!prev) return prev;
      const next: CeibaCsvBundle = {
        ...prev,
        ...actualizacion,
        meta: { ...prev.meta }
      };
      for (const [k, v] of Object.entries(metaUpdate)) {
        if (next.meta[k]) {
          next.meta[k] = { ...next.meta[k], ...v };
        }
      }
      aplicarBundleDerivado(next);
      return next;
    });
  };

  const resumenMensual = useMemo(
    () => (csvBundle && csvBundle.ventas_diarias.length > 0 ? buildResumenMensualFromCsv(csvBundle) : RESUMEN_MENSUAL_2025),
    [csvBundle]
  );

  const categorias = useMemo(
    () => (csvBundle && csvBundle.ventas_mensual_sku.length > 0 ? buildCategoriasFromCsv(csvBundle) : CATEGORIAS_2025),
    [csvBundle]
  );

  const proveedores = useMemo(
    () => (csvBundle && csvBundle.proveedores.length > 0 ? buildProveedoresFromCsv(csvBundle) : PROVEEDORES_2025),
    [csvBundle]
  );

  const empleados = useMemo(
    () => (csvBundle && csvBundle.empleados.length > 0 ? buildEmpleadosFromCsv(csvBundle) : EMPLEADOS_2025),
    [csvBundle]
  );

  const desgloseCajaFn = useCallback(
    (meses: number[]) =>
      csvBundle && csvBundle.cierres_caja.length > 0
        ? buildDesgloseCajaPorCajeroYTurno(csvBundle, meses)
        : { porCajero: [], porTurno: [] },
    [csvBundle]
  );

  const [ventas, setVentas] = useState<VentaPosRecord[]>([
    {
      idVenta: 'V-904112',
      fecha: '2025-12-08',
      hora: '09:14:22',
      cajero: 'Marta Hernández',
      caja: 'Caja 1',
      metodoPago: 'Efectivo',
      total: 14.3,
      recibido: 20,
      cambio: 5.7,
      estado: 'Completada',
      items: [
        {
          sku: 'SKU-0166',
          codigoBarras: '741000100166',
          nombre: 'Tortillas empacadas Maíz Fino bolsa 20',
          categoria: 'Panadería y galletas',
          ubicacionSala: 'G07-N2',
          loteId: 'LOT-0166-25',
          fechaVencimiento: '2025-12-10',
          precio: 1.26,
          cantidad: 5
        }
      ]
    }
  ]);
  const [quiebres, setQuiebres] = useState<QuiebreRegistrado[]>([]);
  const [mermas, setMermas] = useState<MermaRegistro[]>([]);

  const ventasEfectivoTurno = ventas
    .filter((v) => v.estado === 'Completada' && v.metodoPago === 'Efectivo')
    .reduce((s, v) => s + v.total, 0);

  const handleRegistrarVenta = (venta: VentaPosRecord) => {
    setVentas((prev) => [venta, ...prev]);

    setProductos((prev) =>
      prev.map((p) => {
        const vendido = venta.items.find((i) => i.sku === p.sku);
        if (!vendido) return p;
        let restante = vendido.cantidad;
        const nuevosLotes = p.lotes
          .slice()
          .sort((a, b) => a.fechaVencimiento.localeCompare(b.fechaVencimiento))
          .map((l) => {
            if (restante <= 0) return l;
            const desc = Math.min(l.cantidad, restante);
            restante -= desc;
            return { ...l, cantidad: l.cantidad - desc };
          });
        return {
          ...p,
          stockActual: Math.max(0, p.stockActual - vendido.cantidad),
          lotes: nuevosLotes
        };
      })
    );

    if (venta.metodoPago === 'Fiado' && venta.clienteFiado) {
      setClientesFiado((prev) =>
        prev.map((c) =>
          c.nombre === venta.clienteFiado
            ? {
                ...c,
                d0_30: c.d0_30 + venta.total,
                saldoTotal: c.saldoTotal + venta.total
              }
            : c
        )
      );
    }
  };

  const handleAnularVenta = (idVenta: string, supervisor: string, motivo: string) => {
    const objetivo = ventas.find((v) => v.idVenta === idVenta);
    if (!objetivo || objetivo.estado === 'Anulada') return;

    setVentas((prev) =>
      prev.map((v) =>
        v.idVenta === idVenta
          ? { ...v, estado: 'Anulada', autorizadoPor: supervisor, motivoAnulacion: motivo }
          : v
      )
    );

    setProductos((prev) =>
      prev.map((p) => {
        const item = objetivo.items.find((i) => i.sku === p.sku);
        if (!item) return p;
        return { ...p, stockActual: p.stockActual + item.cantidad };
      })
    );
  };

  const handleReubicarSku = (
    sku: string,
    ubicacionSala: string,
    nivelSala: SkuCatalogo['nivelSala'],
    frentes: number,
    ubicacionBodega: string,
    nivelBodega: SkuCatalogo['nivelBodega']
  ) => {
    setProductos((prev) =>
      prev.map((p) =>
        p.sku === sku
          ? { ...p, ubicacionSala, nivelSala, frentes, ubicacionBodega, nivelBodega }
          : p
      )
    );
  };

  const handleAgregarLote = (
    sku: string,
    loteId: string,
    cantidad: number,
    fechaVenc: string,
    ubicacion: string
  ) => {
    setProductos((prev) =>
      prev.map((p) =>
        p.sku === sku
          ? {
              ...p,
              stockActual: p.stockActual + cantidad,
              lotes: [
                ...p.lotes,
                {
                  loteId,
                  cantidad,
                  fechaIngreso: '2025-12-08',
                  fechaVencimiento: fechaVenc,
                  ubicacion
                }
              ]
            }
          : p
      )
    );
  };

  const handleRegistrarMerma = (m: MermaRegistro) => {
    setMermas((prev) => [m, ...prev]);
    setProductos((prev) =>
      prev.map((p) =>
        p.sku === m.sku
          ? {
              ...p,
              stockActual: Math.max(0, p.stockActual - m.cantidad),
              mermaAnualCosto: Number((p.mermaAnualCosto + m.costoTotalConIva).toFixed(2)),
              mermaAnualUnidades: p.mermaAnualUnidades + m.cantidad
            }
          : p
      )
    );
  };

  const handleAplicarConteoCiego = (sku: string, conteoFisico: number) => {
    const prod = productos.find((p) => p.sku === sku);
    if (!prod) return;
    const diff = conteoFisico - prod.stockActual;
    if (diff < 0) {
      setMermas((prev) => [
        {
          id: `CNT-${Date.now().toString().slice(-5)}`,
          fecha: '2025-12-08',
          sku: prod.sku,
          nombre: prod.nombre,
          loteId: 'CONTEO-CIEGO',
          motivo: 'Ajuste por conteo físico',
          cantidad: Math.abs(diff),
          costoTotalConIva: Number((Math.abs(diff) * prod.costoUnitario).toFixed(2)),
          ubicacion: `${prod.ubicacionSala} / ${prod.ubicacionBodega}`
        },
        ...prev
      ]);
    }
    setProductos((prev) =>
      prev.map((p) => (p.sku === sku ? { ...p, stockActual: conteoFisico } : p))
    );
  };

  const handleAbonoFiado = (clienteId: string, monto: number) => {
    setClientesFiado((prev) =>
      prev.map((c) => {
        if (c.id !== clienteId) return c;
        let resto = monto;
        const d90 = Math.max(0, c.d90Plus - resto);
        resto = Math.max(0, resto - c.d90Plus);
        const d61 = Math.max(0, c.d61_90 - resto);
        resto = Math.max(0, resto - c.d61_90);
        const d31 = Math.max(0, c.d31_60 - resto);
        resto = Math.max(0, resto - c.d31_60);
        const d0 = Math.max(0, c.d0_30 - resto);
        const nuevoSaldo = Number((d0 + d31 + d61 + d90).toFixed(2));
        return {
          ...c,
          d90Plus: d90,
          d61_90: d61,
          d31_60: d31,
          d0_30: d0,
          saldoTotal: nuevoSaldo,
          bloqueadoPos: d90 > 0 || d61 > 0 || d31 > 0 || nuevoSaldo > c.limiteCredito
        };
      })
    );
  };

  const handleToggleBloqueoFiado = (clienteId: string) => {
    setClientesFiado((prev) =>
      prev.map((c) => (c.id === clienteId ? { ...c, bloqueadoPos: !c.bloqueadoPos } : c))
    );
  };

  const navItems: {
    id: VistaId;
    label: string;
    icon: React.ReactNode;
    roles: RolAcceso[];
  }[] = [
    {
      id: 'fugas',
      label: 'Dashboard de Fugas',
      icon: <BarChart3 className="w-4 h-4" />,
      roles: ['Admin', 'Ventas y Caja', 'Bodega']
    },
    {
      id: 'pos',
      label: 'Punto de Venta (POS)',
      icon: <ShoppingCart className="w-4 h-4" />,
      roles: ['Admin', 'Ventas y Caja']
    },
    {
      id: 'ubicaciones',
      label: 'Ubicaciones y Trimestres',
      icon: <MapPin className="w-4 h-4" />,
      roles: ['Admin', 'Bodega', 'Ventas y Caja']
    },
    {
      id: 'inventario',
      label: 'Inventario FEFO y Mermas',
      icon: <Boxes className="w-4 h-4" />,
      roles: ['Admin', 'Bodega', 'Ventas y Caja']
    },
    {
      id: 'caja',
      label: 'Caja Ciega y Tarjetas',
      icon: <CreditCard className="w-4 h-4" />,
      roles: ['Admin', 'Ventas y Caja']
    },
    {
      id: 'compras',
      label: 'Compras 3-Way, CxC y Planilla',
      icon: <FileCheck2 className="w-4 h-4" />,
      roles: ['Admin', 'Bodega']
    },
    {
      id: 'datos',
      label: 'Carga CSV y Google Sheets',
      icon: <Database className="w-4 h-4" />,
      roles: ['Admin']
    }
  ];

  const handleLoginSuccess = (nuevaSesion: UsuarioSesion) => {
    setSesion(nuevaSesion);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nuevaSesion));
    const vistaInicial: VistaId =
      nuevaSesion.rol === 'Admin'
        ? 'fugas'
        : nuevaSesion.rol === 'Ventas y Caja'
        ? 'pos'
        : 'inventario';
    setVista(vistaInicial);
  };

  const handleCerrarSesion = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setSesion(null);
  };

  if (!sesion) {
    return <LoginScreen empleados={empleados} onLoginSuccess={handleLoginSuccess} />;
  }

  const itemsVisibles = navItems.filter((n) => n.roles.includes(sesion.rol));
  const vistaActualValida = itemsVisibles.some((i) => i.id === vista) ? vista : itemsVisibles[0].id;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#1E293B]">
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between gap-6 sticky top-0 z-30 no-print">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#457359] text-white flex items-center justify-center">
            <Store className="w-5 h-5" />
          </div>
          <span className="text-base font-extrabold text-[#457359] tracking-tight whitespace-nowrap">
            Súper La Ceiba · ERP
          </span>
        </div>

        <nav className="hidden xl:flex items-center gap-5 text-xs font-semibold text-slate-600 overflow-x-auto">
          {itemsVisibles.map((item) => (
            <button
              key={item.id}
              onClick={() => setVista(item.id)}
              className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                vistaActualValida === item.id
                  ? 'border-[#D37897] text-slate-900 font-bold'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block text-right">
            <div className="text-xs font-bold text-slate-900 whitespace-nowrap">{sesion.nombre}</div>
            <div className="text-[11px] text-slate-500 whitespace-nowrap">{sesion.rol}</div>
          </div>
          <button
            onClick={handleCerrarSesion}
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Salir
          </button>
        </div>
      </header>

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <aside className="hidden md:flex md:w-60 shrink-0 flex-col bg-white border-r border-slate-200 p-4 gap-1 no-print">
          <div className="px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Módulos de Control
          </div>
          {itemsVisibles.map((item) => (
            <button
              key={item.id}
              onClick={() => setVista(item.id)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                vistaActualValida === item.id
                  ? 'bg-[#D37897] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </aside>

        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-1.5 flex overflow-x-auto gap-1 z-30 no-print">
          {itemsVisibles.map((item) => (
            <button
              key={item.id}
              onClick={() => setVista(item.id)}
              className={`px-3 py-2 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                vistaActualValida === item.id ? 'bg-[#D37897] text-white' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main className="flex-1 p-5 md:p-6 pb-20 md:pb-8 min-w-0">
          {vistaActualValida === 'fugas' && (
            <DashboardFugas
              resumenMensual={resumenMensual}
              categorias={categorias}
              productos={productos}
              clientesFiado={clientesFiado}
              proveedores={proveedores}
              empleados={empleados}
              desgloseCaja={desgloseCajaFn}
            />
          )}
          {vistaActualValida === 'pos' && (
            <PosTerminal
              productos={productos}
              clientesFiado={clientesFiado}
              ventas={ventas}
              quiebres={quiebres}
              usuarioNombre={sesion.nombre}
              onRegistrarVenta={handleRegistrarVenta}
              onAnularVenta={handleAnularVenta}
              onRegistrarQuiebre={(q) => setQuiebres((prev) => [q, ...prev])}
            />
          )}
          {vistaActualValida === 'ubicaciones' && (
            <MapaUbicaciones productos={productos} onReubicarSku={handleReubicarSku} />
          )}
          {vistaActualValida === 'inventario' && (
            <InventarioFefo
              productos={productos}
              mermas={mermas}
              onAgregarLote={handleAgregarLote}
              onRegistrarMerma={handleRegistrarMerma}
              onAplicarConteoCiego={handleAplicarConteoCiego}
            />
          )}
          {vistaActualValida === 'caja' && (
            <CajaTarjetas ventasEfectivoTurno={ventasEfectivoTurno} usuarioNombre={sesion.nombre} />
          )}
          {vistaActualValida === 'compras' && (
            <ComprasCxCPlanilla
              clientesFiado={clientesFiado}
              proveedores={proveedores}
              empleados={empleados}
              onRegistrarAbonoFiado={handleAbonoFiado}
              onToggleBloqueoFiado={handleToggleBloqueoFiado}
            />
          )}
          {vistaActualValida === 'datos' && (
            <CargaDatosModelo
              bundle={csvBundle}
              cargando={cargandoCsv}
              onActualizarBundle={handleActualizarBundle}
              onRestaurarOriginales={cargarCsvOriginales}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
