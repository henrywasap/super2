import {
  CategoriaResumen,
  ClienteFiado,
  EmpleadoPlanilla,
  MesResumen,
  ProveedorResumen,
  SkuCatalogo
} from '../data/ceiba2025';
import { CeibaCsvBundle } from './csvLoader';

const MESES_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

function parseSalaLocation(raw: string): { mueble: string; nivel: SkuCatalogo['nivelSala'] } {
  // Ejemplos: "P5-A-N4", "G04-B-N3", "Z1-N3", "R2-N4"
  const parts = (raw || 'G01-A-N3').split('-');
  const mueble = parts[0] || 'G01';
  const last = parts[parts.length - 1];
  const nivel = (['N1', 'N2', 'N3', 'N4', 'N5'].includes(last) ? last : 'N3') as SkuCatalogo['nivelSala'];
  return { mueble, nivel };
}

function parseBodegaLocation(raw: string): { mueble: string; nivel: SkuCatalogo['nivelBodega'] } {
  const parts = (raw || 'B1-N1').split('-');
  const mueble = parts[0] || 'B1';
  const last = parts[parts.length - 1];
  const nivel = (['N1', 'N2', 'N3', 'N4'].includes(last) ? last : 'N1') as SkuCatalogo['nivelBodega'];
  return { mueble, nivel };
}

export interface CajeroResumenCsv {
  cajero: string;
  turnos: number;
  turnosConFaltante: number;
  diferenciaNeta: number;
  anulacionesCant: number;
  anulacionesMonto: number;
}

export interface TurnoResumenCsv {
  turno: string;
  turnos: number;
  diferenciaNeta: number;
  anulacionesCant: number;
}

export function buildProductosFromCsv(bundle: CeibaCsvBundle): SkuCatalogo[] {
  if (bundle.catalogo.length === 0) return [];

  // Mapas auxiliares por SKU
  const invDic = new Map<string, number>();
  for (const row of bundle.inventario_mensual) {
    if (row.mes === 12) invDic.set(row.sku, row.stock_total_fisico);
  }

  const ventasPorSku = new Map<string, { unidades: number; ventaPerdida: number }>();
  for (const row of bundle.ventas_mensual_sku) {
    const prev = ventasPorSku.get(row.sku) || { unidades: 0, ventaPerdida: 0 };
    prev.unidades += row.unidades;
    prev.ventaPerdida += row.venta_perdida_estimada;
    ventasPorSku.set(row.sku, prev);
  }

  const quiebresPorSku = new Map<string, { dias: number; ventaPerdida: number }>();
  for (const row of bundle.quiebres_mensual) {
    const prev = quiebresPorSku.get(row.sku) || { dias: 0, ventaPerdida: 0 };
    prev.dias += row.dias_con_quiebre;
    prev.ventaPerdida += row.venta_perdida_estimada;
    quiebresPorSku.set(row.sku, prev);
  }

  const mermasPorSku = new Map<string, { costo: number; unidades: number }>();
  for (const row of bundle.mermas) {
    const prev = mermasPorSku.get(row.sku) || { costo: 0, unidades: 0 };
    prev.costo += row.costo_total;
    prev.unidades += row.cantidad;
    mermasPorSku.set(row.sku, prev);
  }

  // Calcular percentiles para clasificación ABC real
  const sortedUnits = [...bundle.catalogo]
    .map((c) => ventasPorSku.get(c.sku)?.unidades ?? 0)
    .sort((a, b) => b - a);
  const corteA = sortedUnits[Math.floor(sortedUnits.length * 0.25)] ?? 1500;
  const corteB = sortedUnits[Math.floor(sortedUnits.length * 0.6)] ?? 400;

  return bundle.catalogo.map((c) => {
    const sala = parseSalaLocation(c.ubic_sala_M10_M12);
    const bod = parseBodegaLocation(c.ubic_bodega_M10_M12);
    const vta = ventasPorSku.get(c.sku) || { unidades: 0, ventaPerdida: 0 };
    const q = quiebresPorSku.get(c.sku) || { dias: 0, ventaPerdida: 0 };
    const m = mermasPorSku.get(c.sku) || { costo: 0, unidades: 0 };
    const stock = invDic.get(c.sku) ?? c.stock_minimo_sistema;

    let abc: SkuCatalogo['rotacionABC'] = 'C';
    if (vta.unidades >= corteA) abc = 'A';
    else if (vta.unidades >= corteB) abc = 'B';
    else if (vta.unidades < 60) abc = 'D';

    const esPer = c.perecedero.toLowerCase() === 'sí' || c.perecedero.toLowerCase() === 'si';
    // Mínimo dinámico sugerido basado en venta diaria promedio * días cobertura (4d perecedero, 10d seco)
    const vtaDiaria = vta.unidades / 365;
    const minSugerido = Math.max(4, Math.round(vtaDiaria * (esPer ? 4 : 10)));

    // Generar lote realista para FEFO según vida útil
    const venceDate = new Date(2025, 11, 8 + Math.min(365, Math.max(2, Math.round(c.vida_util_dias * 0.4))));
    const venceISO = venceDate.toISOString().slice(0, 10);

    return {
      sku: c.sku,
      codigoBarras: c.codigo_barras,
      nombre: c.nombre,
      marca: c.marca,
      categoria: c.categoria,
      proveedorId: c.proveedor_id,
      precioVenta: c.precio_inicial,
      costoUnitario: c.costo_inicial,
      esPerecedero: esPer,
      diasVidaUtil: c.vida_util_dias,
      stockActual: stock,
      minimoActual: c.stock_minimo_sistema,
      maximoActual: c.stock_maximo_sistema,
      minimoDinamicoSugerido: minSugerido,
      ubicacionSala: sala.mueble,
      nivelSala: sala.nivel,
      frentes: abc === 'A' ? 2 : 1,
      ubicacionBodega: bod.mueble,
      nivelBodega: bod.nivel,
      rotacionABC: abc,
      unidadesVendidasTrimestre: Math.round(vta.unidades / 4),
      ventaNoRealizadaAnual: Number((q.ventaPerdida || vta.ventaPerdida).toFixed(2)),
      diasAgotadoGondola: q.dias,
      mermaAnualCosto: Number(m.costo.toFixed(2)),
      mermaAnualUnidades: m.unidades,
      lotes: [
        {
          loteId: `LOT-${c.sku.replace('SKU-', '')}-25`,
          cantidad: stock,
          fechaIngreso: '2025-12-01',
          fechaVencimiento: venceISO,
          ubicacion: `${sala.mueble}-${sala.nivel}`
        }
      ]
    };
  });
}

export function buildClientesFiadoFromCsv(bundle: CeibaCsvBundle): ClienteFiado[] {
  const mes12 = bundle.cxc_antiguedad_mensual.filter((r) => r.mes === 12);
  return mes12
    .map((r, idx) => ({
      id: `CXC-${String(idx + 1).padStart(2, '0')}`,
      nombre: r.cliente,
      limiteCredito: r.saldo_total > 400 ? 400 : 250,
      d0_30: r.d0_30,
      d31_60: r.d31_60,
      d61_90: r.d61_90,
      d90Plus: r.d90_plus,
      saldoTotal: r.saldo_total,
      bloqueadoPos: r.d90_plus > 0 || r.d61_90 > 0 || r.d31_60 > 0,
      ultimoPago: r.d90_plus > 0 ? '2025-09-15' : '2025-12-15'
    }))
    .sort((a, b) => b.saldoTotal - a.saldoTotal);
}

export function buildEmpleadosFromCsv(bundle: CeibaCsvBundle): EmpleadoPlanilla[] {
  const planDic = new Map<string, number>();
  for (const p of bundle.planilla_mensual) {
    if (p.mes === 12) planDic.set(p.emp_id, p.salario_mensual_pagado);
  }
  return bundle.empleados.map((e) => {
    const despedido = e.estado_2025.toLowerCase().includes('despedido');
    return {
      id: e.emp_id,
      nombre: e.nombre,
      puesto: e.cargo,
      area: e.area,
      salarioPactadoEneSep: e.salario_mensual_pactado,
      salarioAjustadoOctDic: despedido ? 0 : (planDic.get(e.emp_id) ?? e.salario_mensual_pactado),
      fechaIngreso: e.fecha_ingreso,
      estado: despedido ? 'Despedido' : 'Activo',
      fechaSalida: e.fecha_salida || undefined
    };
  });
}

export function buildProveedoresFromCsv(bundle: CeibaCsvBundle): ProveedorResumen[] {
  return bundle.proveedores.map((p) => {
    const facs = bundle.facturas_proveedor.filter((f) => f.proveedor_id === p.proveedor_id);
    const ords = bundle.ordenes_y_recepciones.filter((o) => o.proveedor_id === p.proveedor_id);
    const pags = bundle.pagos_proveedor.filter((pg) => pg.proveedor_id === p.proveedor_id);

    const comprasAnuales = facs.reduce((s, f) => s + f.total, 0);
    const atrasoProm = ords.length > 0 ? ords.reduce((s, o) => s + o.dias_tarde, 0) / ords.length : 0;
    const faltantes = ords.filter((o) => o.faltante_detectado > 0).length;
    const pagsMora = pags.filter((pg) => pg.recargo_por_mora > 0);
    const recargos = pagsMora.reduce((s, pg) => s + pg.recargo_por_mora, 0);

    let descuento = 'Sin descuento registrado';
    if (p.proveedor_id === 'S02') descuento = '2% pronto pago ≤ 10 días';
    if (p.proveedor_id === 'S07') descuento = 'Pago contado (0 días)';
    if (p.proveedor_id === 'S08') descuento = 'Negociar devolución de pan vencido';

    return {
      id: p.proveedor_id,
      nombre: p.proveedor,
      creditoDias: p.plazo_credito_dias,
      entregaPrometidaDias: p.tiempo_entrega_prometido_dias,
      comprasAnuales: Math.round(comprasAnuales),
      facturas: facs.length,
      diasAtrasoPromedio: Number(atrasoProm.toFixed(2)),
      lineasFaltanteSistema: faltantes,
      lineasTotales: ords.length,
      facturasConRecargo: pagsMora.length,
      recargosMora: Math.round(recargos),
      descuentoProntoPago: descuento,
      observacionAuditoria:
        pagsMora.length > 0
          ? `${pagsMora.length} de ${facs.length} facturas pagadas con recargo ($${Math.round(recargos)}).`
          : `Sin recargos · ${ords.length} líneas recibidas (faltantes registrados en sistema: ${faltantes}).`
    };
  });
}

export function buildCategoriasFromCsv(bundle: CeibaCsvBundle): CategoriaResumen[] {
  const byCat = new Map<
    string,
    { ventasBrutas: number; costoBruto: number; vtaPerdida: number; mermaCosto: number }
  >();

  for (const r of bundle.ventas_mensual_sku) {
    const cur = byCat.get(r.categoria) || { ventasBrutas: 0, costoBruto: 0, vtaPerdida: 0, mermaCosto: 0 };
    cur.ventasBrutas += r.venta_bruta_iva_incl;
    cur.costoBruto += r.costo_iva_incl;
    cur.vtaPerdida += r.venta_perdida_estimada;
    byCat.set(r.categoria, cur);
  }

  for (const m of bundle.mermas) {
    const cur = byCat.get(m.categoria) || { ventasBrutas: 0, costoBruto: 0, vtaPerdida: 0, mermaCosto: 0 };
    cur.mermaCosto += m.costo_total;
    byCat.set(m.categoria, cur);
  }

  return Array.from(byCat.entries())
    .map(([categoria, d]) => {
      const margen = d.ventasBrutas > 0 ? ((d.ventasBrutas - d.costoBruto) / d.ventasBrutas) * 100 : 0;
      const mermaPct = d.ventasBrutas > 0 ? (d.mermaCosto / d.ventasBrutas) * 100 : 0;
      return {
        categoria,
        ventasConIva: Math.round(d.ventasBrutas),
        margenBrutoPct: Number(margen.toFixed(1)),
        mermaCostoConIva: Math.round(d.mermaCosto),
        mermaSobreVentasPct: Number(mermaPct.toFixed(1)),
        ventaNoRealizada: Math.round(d.vtaPerdida),
        mueblesAsignadosT4: '-'
      };
    })
    .sort((a, b) => b.ventasConIva - a.ventasConIva);
}

export function buildResumenMensualFromCsv(bundle: CeibaCsvBundle): MesResumen[] {
  const meses: MesResumen[] = [];

  for (let mes = 1; mes <= 12; mes++) {
    const vDias = bundle.ventas_diarias.filter((v) => v.mes === mes);
    const vSku = bundle.ventas_mensual_sku.filter((v) => v.mes === mes);
    const qMes = bundle.quiebres_mensual.filter((q) => q.mes === mes);
    const mMes = bundle.mermas.filter((m) => m.mes === mes);
    const cMes = bundle.cierres_caja.filter((c) => c.mes === mes);
    const tMes = bundle.liquidacion_tarjetas.filter((t) => t.mes === mes);
    const gMes = bundle.gastos_operativos.filter((g) => g.mes === mes);
    const pMes = bundle.planilla_mensual.filter((p) => p.mes === mes);

    const facsMes = new Map<string, number>();
    for (const f of bundle.facturas_proveedor) {
      if (f.mes === mes) facsMes.set(f.factura, mes);
    }
    // Recargos por fecha de pago en el mes
    const moraMes = bundle.pagos_proveedor
      .filter((pg) => Number(pg.fecha_pago.slice(5, 7)) === mes)
      .reduce((s, pg) => s + pg.recargo_por_mora, 0);

    const ventasBrutas = vDias.reduce((s, v) => s + v.venta_bruta, 0);
    const ventasNetas = vDias.reduce((s, v) => s + v.venta_neta_sin_iva, 0);
    const tickets = vDias.reduce((s, v) => s + v.tickets, 0);
    const efectivo = vDias.reduce((s, v) => s + v.efectivo, 0);
    const tarjeta = vDias.reduce((s, v) => s + v.tarjeta, 0);
    const transferencia = vDias.reduce((s, v) => s + v.transferencia, 0);
    const billetera = vDias.reduce((s, v) => s + v.billetera_movil, 0);
    const fiado = vDias.reduce((s, v) => s + v.fiado, 0);

    const costoConIva = vSku.reduce((s, v) => s + v.costo_iva_incl, 0);
    const costoVendidoSinIva = costoConIva / 1.13;
    const ventaNoRealizada = qMes.reduce((s, q) => s + q.venta_perdida_estimada, 0);

    const mermaVenc = mMes
      .filter((m) => m.motivo.toLowerCase().includes('vencim'))
      .reduce((s, m) => s + m.costo_total, 0);
    const mermaAjuste = mMes
      .filter((m) => m.motivo.toLowerCase().includes('ajuste') || m.motivo.toLowerCase().includes('conteo'))
      .reduce((s, m) => s + m.costo_total, 0);
    const mermaRotura = mMes
      .filter((m) => m.motivo.toLowerCase().includes('rotura') || m.motivo.toLowerCase().includes('daño'))
      .reduce((s, m) => s + m.costo_total, 0);
    const mermaHumedad = mMes
      .filter((m) => m.motivo.toLowerCase().includes('humedad') || m.motivo.toLowerCase().includes('plaga'))
      .reduce((s, m) => s + m.costo_total, 0);
    const mermaTotalConIva = mMes.reduce((s, m) => s + m.costo_total, 0);
    const mermaRegistradaSinIva = mermaTotalConIva / 1.13;

    const planillaCostoEmpresa = pMes.reduce((s, p) => s + p.costo_total_empresa, 0);
    const gastosOperativos = gMes.reduce((s, g) => s + g.monto, 0);
    const salariosDevengados = pMes.reduce((s, p) => s + p.salario_devengado, 0);
    const horasExtra = pMes.reduce((s, p) => s + p.pago_horas_extra, 0);
    const aguinaldo = pMes.reduce((s, p) => s + p.aguinaldo, 0);
    const cuotasPatronales = pMes.reduce(
      (s, p) => s + p.isss_patronal_7_5pct + p.afp_patronal_8_75pct + p.insaforp_1pct,
      0
    );
    const salarioMinimoVigente = pMes[0]?.salario_minimo_vigente_comercio ?? (mes >= 6 ? 408.8 : 365);

    const comisionConIva = tMes.reduce((s, t) => s + t.comision + t.iva_comision, 0);
    const comisionSinIva = tMes.reduce((s, t) => s + t.comision, 0);
    const depositosRecibidos = tMes.reduce((s, t) => s + t.deposito_recibido, 0);
    const diferenciaTarjeta = tMes.reduce((s, t) => s + t.diferencia, 0);
    const tasaProm =
      tarjeta > 0 ? (comisionConIva / tarjeta) * 100 : (tMes[0]?.tasa_comision ?? 0.025) * 113;
    const lotesSinDeposito = tMes.filter((t) => t.estado.toLowerCase().includes('sin dep')).length;
    const contracargos = tMes.filter((t) => t.estado.toLowerCase().includes('contracargo')).length;

    const turnosCaja = cMes.length;
    const efectivoEsperadoCaja = cMes.reduce((s, c) => s + c.efectivo_esperado, 0);
    const faltantesCaja = cMes
      .filter((c) => c.diferencia < 0)
      .reduce((s, c) => s + Math.abs(c.diferencia), 0);
    const sobrantesCaja = cMes
      .filter((c) => c.diferencia > 0)
      .reduce((s, c) => s + c.diferencia, 0);
    const diferenciaNetaCaja = cMes.reduce((s, c) => s + c.diferencia, 0);
    const turnosConFaltante = cMes.filter((c) => c.diferencia < 0).length;
    const anulacionesCantidad = cMes.reduce((s, c) => s + c.anulaciones_cantidad, 0);
    const anulacionesMonto = cMes.reduce((s, c) => s + c.anulaciones_monto, 0);

    const utilidadAntesImpuestos =
      ventasNetas -
      costoVendidoSinIva -
      mermaRegistradaSinIva -
      planillaCostoEmpresa -
      gastosOperativos -
      comisionSinIva +
      diferenciaNetaCaja -
      moraMes;

    meses.push({
      mesIndex: mes,
      mes: MESES_ES[mes - 1],
      trimestre: (Math.ceil(mes / 3) as 1 | 2 | 3 | 4),
      ventasBrutas: Math.round(ventasBrutas),
      ventasNetas: Math.round(ventasNetas),
      tickets,
      ticketPromedio: tickets > 0 ? Number((ventasBrutas / tickets).toFixed(2)) : 0,
      efectivo: Math.round(efectivo),
      tarjeta: Math.round(tarjeta),
      transferencia: Math.round(transferencia),
      billetera: Math.round(billetera),
      fiado: Math.round(fiado),
      ventaNoRealizada: Math.round(ventaNoRealizada),
      costoVendido: Math.round(costoVendidoSinIva),
      mermaRegistradaSinIva: Math.round(mermaRegistradaSinIva),
      mermaAjusteConteo: Math.round(mermaAjuste),
      mermaHumedadPlaga: Math.round(mermaHumedad),
      mermaRoturaDano: Math.round(mermaRotura),
      mermaVencimiento: Math.round(mermaVenc),
      mermaTotalConIva: Math.round(mermaTotalConIva),
      planillaCostoEmpresa: Math.round(planillaCostoEmpresa),
      gastosOperativos: Math.round(gastosOperativos),
      comisionTarjetasSinIva: Math.round(comisionSinIva),
      comisionTarjetasConIva: Math.round(comisionConIva),
      tasaComisionTarjeta: Number(tasaProm.toFixed(2)),
      depositosTarjetaRecibidos: Math.round(depositosRecibidos),
      diferenciaTarjeta: Math.round(diferenciaTarjeta),
      lotesSinDeposito,
      contracargos,
      turnosCaja,
      efectivoEsperadoCaja: Math.round(efectivoEsperadoCaja),
      faltantesCaja: Math.round(faltantesCaja),
      sobrantesCaja: Math.round(sobrantesCaja),
      diferenciaNetaCaja: Math.round(diferenciaNetaCaja),
      turnosConFaltante,
      anulacionesCantidad,
      anulacionesMonto: Math.round(anulacionesMonto),
      recargosMoraProveedores: Math.round(moraMes),
      utilidadAntesImpuestos: Math.round(utilidadAntesImpuestos),
      utilidadEsperadaMin: Math.round(ventasNetas * 0.06),
      utilidadEsperadaMax: Math.round(ventasNetas * 0.08),
      salariosDevengados: Math.round(salariosDevengados),
      horasExtra: Math.round(horasExtra),
      aguinaldo: Math.round(aguinaldo),
      cuotasPatronales: Math.round(cuotasPatronales),
      salarioMinimoVigente
    });
  }

  return meses;
}

export function buildDesgloseCajaPorCajeroYTurno(
  bundle: CeibaCsvBundle,
  mesesFiltro: number[]
): { porCajero: CajeroResumenCsv[]; porTurno: TurnoResumenCsv[] } {
  const mesSet = new Set(mesesFiltro);
  const cajeroMap = new Map<string, CajeroResumenCsv>();
  const turnoMap = new Map<string, TurnoResumenCsv>();

  for (const row of bundle.cierres_caja) {
    if (!mesSet.has(row.mes)) continue;
    const c = cajeroMap.get(row.cajero) || {
      cajero: row.cajero,
      turnos: 0,
      turnosConFaltante: 0,
      diferenciaNeta: 0,
      anulacionesCant: 0,
      anulacionesMonto: 0
    };
    c.turnos++;
    if (row.diferencia < 0) c.turnosConFaltante++;
    c.diferenciaNeta += row.diferencia;
    c.anulacionesCant += row.anulaciones_cantidad;
    c.anulacionesMonto += row.anulaciones_monto;
    cajeroMap.set(row.cajero, c);

    const t = turnoMap.get(row.turno) || {
      turno: row.turno,
      turnos: 0,
      diferenciaNeta: 0,
      anulacionesCant: 0
    };
    t.turnos++;
    t.diferenciaNeta += row.diferencia;
    t.anulacionesCant += row.anulaciones_cantidad;
    turnoMap.set(row.turno, t);
  }

  return {
    porCajero: Array.from(cajeroMap.values()).sort((a, b) => a.diferenciaNeta - b.diferenciaNeta),
    porTurno: Array.from(turnoMap.values())
  };
}
