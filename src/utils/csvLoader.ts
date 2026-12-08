// Parser RFC-4180 y cargador real de los archivos CSV del caso Súper La Ceiba 2025

export interface CsvCatalogoRow {
  sku: string;
  codigo_barras: string;
  nombre: string;
  categoria: string;
  familia: string;
  marca: string;
  presentacion: string;
  proveedor_id: string;
  proveedor: string;
  costo_inicial: number;
  precio_inicial: number;
  vida_util_dias: number;
  unidades_por_caja: number;
  stock_minimo_sistema: number;
  stock_maximo_sistema: number;
  capacidad_en_sala: number;
  perecedero: string;
  ubic_sala_M1_M3: string;
  ubic_sala_M4_M6: string;
  ubic_sala_M7_M9: string;
  ubic_sala_M10_M12: string;
  ubic_bodega_M1_M3: string;
  ubic_bodega_M4_M6: string;
  ubic_bodega_M7_M9: string;
  ubic_bodega_M10_M12: string;
}

export interface CsvCierreCajaRow {
  fecha: string;
  mes: number;
  turno: string;
  caja: string;
  cajero: string;
  fondo_inicial: number;
  tickets: number;
  ventas_efectivo: number;
  ventas_tarjeta: number;
  ventas_transferencia: number;
  ventas_billetera: number;
  ventas_fiado: number;
  retiros_y_gastos_registrados: number;
  efectivo_esperado: number;
  efectivo_contado: number;
  diferencia: number;
  resultado: string;
  anulaciones_cantidad: number;
  anulaciones_monto: number;
}

export interface CsvMermaRow {
  fecha: string;
  mes: number;
  sku: string;
  nombre: string;
  categoria: string;
  ubicacion: string;
  cantidad: number;
  motivo: string;
  costo_unit: number;
  costo_total: number;
}

export interface CsvConteoRow {
  mes_conteo: number;
  sku: string;
  nombre: string;
  existencia_sistema: number;
  existencia_fisica: number;
  diferencia: number;
  valor_diferencia: number;
}

export interface CsvTarjetaRow {
  fecha_venta: string;
  mes: number;
  lote: string;
  ventas_tarjeta_sistema: number;
  total_lote_terminal: number;
  tasa_comision: number;
  comision: number;
  iva_comision: number;
  neto_esperado: number;
  fecha_deposito_esperada: string;
  deposito_recibido: number;
  diferencia: number;
  estado: string;
}

export interface CsvCxcAntiguedadRow {
  mes: number;
  cliente: string;
  d0_30: number;
  d31_60: number;
  d61_90: number;
  d90_plus: number;
  saldo_total: number;
}

export interface CsvEmpleadoRow {
  emp_id: string;
  nombre: string;
  cargo: string;
  area: string;
  fecha_ingreso: string;
  salario_mensual_pactado: number;
  fecha_salida: string;
  estado_2025: string;
  contrato: string;
  jornada: string;
}

export interface CsvPlanillaRow {
  mes: number;
  emp_id: string;
  nombre: string;
  cargo: string;
  dias_pagados: number;
  salario_minimo_vigente_comercio: number;
  salario_mensual_pagado: number;
  salario_devengado: number;
  horas_extra: number;
  pago_horas_extra: number;
  recargo_30_vacaciones: number;
  aguinaldo: number;
  total_sujeto_a_cotizacion: number;
  isss_empleado_3pct: number;
  afp_empleado_7_25pct: number;
  retencion_renta: number;
  neto_a_pagar: number;
  isss_patronal_7_5pct: number;
  afp_patronal_8_75pct: number;
  insaforp_1pct: number;
  costo_total_empresa: number;
}

export interface CsvProveedorRow {
  proveedor_id: string;
  proveedor: string;
  plazo_credito_dias: number;
  tiempo_entrega_prometido_dias: number;
}

export interface CsvOrdenRecepcionRow {
  orden_compra: string;
  fecha_orden: string;
  proveedor_id: string;
  sku: string;
  tipo_compra: string;
  qty_pedida: number;
  costo_unitario: number;
  fecha_prometida: string;
  fecha_recepcion: string;
  dias_tarde: number;
  qty_registrada: number;
  faltante_detectado: number;
  costo_total_registrado: number;
}

export interface CsvFacturaProveedorRow {
  factura: string;
  proveedor_id: string;
  fecha_factura: string;
  mes: number;
  subtotal: number;
  iva_credito: number;
  total: number;
  plazo_dias: number;
  vence: string;
}

export interface CsvPagoProveedorRow {
  pago: string;
  fecha_pago: string;
  factura: string;
  proveedor_id: string;
  monto_factura: number;
  recargo_por_mora: number;
  monto_pagado: number;
  forma_pago: string;
  dias_despues_del_vencimiento: number;
}

export interface CsvVentasMensualSkuRow {
  mes: number;
  sku: string;
  nombre: string;
  categoria: string;
  unidades: number;
  venta_bruta_iva_incl: number;
  venta_neta_sin_iva: number;
  costo_iva_incl: number;
  unidades_perdidas_quiebre: number;
  venta_perdida_estimada: number;
}

export interface CsvQuiebreMensualRow {
  mes: number;
  sku: string;
  nombre: string;
  unidades_no_vendidas: number;
  venta_perdida_estimada: number;
  dias_con_quiebre: number;
}

export interface CsvInventarioMensualRow {
  mes: number;
  sku: string;
  stock_bodega: number;
  stock_sala: number;
  stock_total_fisico: number;
  valor_a_costo: number;
}

export interface CsvGastoOperativoRow {
  mes: number;
  concepto: string;
  monto: number;
}

export interface CsvReposicionMensualRow {
  mes: number;
  sku: string;
  origen_bodega: string;
  destino_sala: string;
  lineas: number;
  unidades: number;
  metros_estimados: number;
}

export interface CsvVentaDiariaRow {
  fecha: string;
  mes: number;
  dia_semana: string;
  tickets: number;
  venta_bruta: number;
  efectivo: number;
  tarjeta: number;
  transferencia: number;
  billetera_movil: number;
  fiado: number;
  venta_neta_sin_iva: number;
  iva_debito: number;
}

export type DatasetKey =
  | 'catalogo'
  | 'empleados'
  | 'proveedores'
  | 'ventas_mensual_sku'
  | 'quiebres_mensual'
  | 'mermas'
  | 'conteos_fisicos'
  | 'cierres_caja'
  | 'liquidacion_tarjetas'
  | 'cxc_antiguedad_mensual'
  | 'ordenes_y_recepciones'
  | 'facturas_proveedor'
  | 'pagos_proveedor'
  | 'planilla_mensual'
  | 'gastos_operativos'
  | 'inventario_mensual'
  | 'reposicion_mensual'
  | 'ventas_diarias';

export interface DatasetFileMeta {
  key: DatasetKey | 'cxc_movimientos' | 'ventas_diarias_sku';
  label: string;
  archivo: string;
  url: string;
  rows: number;
  status: 'cargado' | 'pendiente' | 'omitido_por_tamano' | 'error';
  lastUpdated: string;
}

export interface CeibaCsvBundle {
  catalogo: CsvCatalogoRow[];
  empleados: CsvEmpleadoRow[];
  proveedores: CsvProveedorRow[];
  ventas_mensual_sku: CsvVentasMensualSkuRow[];
  quiebres_mensual: CsvQuiebreMensualRow[];
  mermas: CsvMermaRow[];
  conteos_fisicos: CsvConteoRow[];
  cierres_caja: CsvCierreCajaRow[];
  liquidacion_tarjetas: CsvTarjetaRow[];
  cxc_antiguedad_mensual: CsvCxcAntiguedadRow[];
  ordenes_y_recepciones: CsvOrdenRecepcionRow[];
  facturas_proveedor: CsvFacturaProveedorRow[];
  pagos_proveedor: CsvPagoProveedorRow[];
  planilla_mensual: CsvPlanillaRow[];
  gastos_operativos: CsvGastoOperativoRow[];
  inventario_mensual: CsvInventarioMensualRow[];
  reposicion_mensual: CsvReposicionMensualRow[];
  ventas_diarias: CsvVentaDiariaRow[];
  meta: Record<string, DatasetFileMeta>;
}

export const CSV_ASSET_CATALOG: Array<{
  key: DatasetFileMeta['key'];
  label: string;
  archivo: string;
  url: string;
  autoload: boolean;
}> = [
  { key: 'catalogo', label: 'Catálogo maestro y ubicaciones', archivo: 'catalogo_33df78a1.csv', url: '/assets/aistudio/catalogo_33df78a1.csv', autoload: true },
  { key: 'proveedores', label: 'Proveedores', archivo: 'proveedores_25c3584b.csv', url: '/assets/aistudio/proveedores_25c3584b.csv', autoload: true },
  { key: 'empleados', label: 'Empleados', archivo: 'empleados_e6245842.csv', url: '/assets/aistudio/empleados_e6245842.csv', autoload: true },
  { key: 'planilla_mensual', label: 'Planilla mensual', archivo: 'planilla_mensual_1e70b521.csv', url: '/assets/aistudio/planilla_mensual_1e70b521.csv', autoload: true },
  { key: 'ventas_mensual_sku', label: 'Ventas mensuales por SKU', archivo: 'ventas_mensual_sku_21fbe281.csv', url: '/assets/aistudio/ventas_mensual_sku_21fbe281.csv', autoload: true },
  { key: 'ventas_diarias', label: 'Ventas diarias totales', archivo: 'ventas_diarias_b75bac45.csv', url: '/assets/aistudio/ventas_diarias_b75bac45.csv', autoload: true },
  { key: 'quiebres_mensual', label: 'Quiebres mensuales', archivo: 'quiebres_mensual_275a6056.csv', url: '/assets/aistudio/quiebres_mensual_275a6056.csv', autoload: true },
  { key: 'inventario_mensual', label: 'Inventario mensual bodega/sala', archivo: 'inventario_mensual_52642b6c.csv', url: '/assets/aistudio/inventario_mensual_52642b6c.csv', autoload: true },
  { key: 'reposicion_mensual', label: 'Reposición mensual bodega -> sala', archivo: 'reposicion_mensual_85928112.csv', url: '/assets/aistudio/reposicion_mensual_85928112.csv', autoload: true },
  { key: 'mermas', label: 'Mermas registradas', archivo: 'mermas_8c152708.csv', url: '/assets/aistudio/mermas_8c152708.csv', autoload: true },
  { key: 'conteos_fisicos', label: 'Conteos físicos trimestrales', archivo: 'conteos_fisicos_4d8100dd.csv', url: '/assets/aistudio/conteos_fisicos_4d8100dd.csv', autoload: true },
  { key: 'cierres_caja', label: 'Cierres de caja (1,460 turnos)', archivo: 'cierres_caja_0043f2bc.csv', url: '/assets/aistudio/cierres_caja_0043f2bc.csv', autoload: true },
  { key: 'liquidacion_tarjetas', label: 'Liquidación de tarjetas', archivo: 'liquidacion_tarjetas_c913a992.csv', url: '/assets/aistudio/liquidacion_tarjetas_c913a992.csv', autoload: true },
  { key: 'cxc_antiguedad_mensual', label: 'Antigüedad de fiado (CxC)', archivo: 'cxc_antiguedad_mensual_5bd1126a.csv', url: '/assets/aistudio/cxc_antiguedad_mensual_5bd1126a.csv', autoload: true },
  { key: 'ordenes_y_recepciones', label: 'Órdenes de compra y recepciones', archivo: 'ordenes_y_recepciones_6369021e.csv', url: '/assets/aistudio/ordenes_y_recepciones_6369021e.csv', autoload: true },
  { key: 'facturas_proveedor', label: 'Facturas de proveedor', archivo: 'facturas_proveedor_508b1d9f.csv', url: '/assets/aistudio/facturas_proveedor_508b1d9f.csv', autoload: true },
  { key: 'pagos_proveedor', label: 'Pagos a proveedor y recargos', archivo: 'pagos_proveedor_77395ca9.csv', url: '/assets/aistudio/pagos_proveedor_77395ca9.csv', autoload: true },
  { key: 'gastos_operativos', label: 'Gastos operativos mensuales', archivo: 'gastos_operativos_f46de2e8.csv', url: '/assets/aistudio/gastos_operativos_f46de2e8.csv', autoload: true },
  { key: 'cxc_movimientos', label: 'Movimientos detallados CxC', archivo: 'cxc_movimientos_a5a8f635.csv', url: '/assets/aistudio/cxc_movimientos_a5a8f635.csv', autoload: false },
  { key: 'ventas_diarias_sku', label: 'Ventas diarias por SKU (90,763 filas)', archivo: 'ventas_diarias_sku_2643921d.csv', url: '/assets/aistudio/ventas_diarias_sku_2643921d.csv', autoload: false }
];

export function parseCsvRecords(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const clean = text.replace(/^\uFEFF/, '').trim();
  if (!clean) return { headers: [], rows: [] };

  const parseLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  };

  const lines = clean.split(/\r?\n/);
  const headers = parseLine(lines[0]).map((h) => h.trim());
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const cols = parseLine(line);
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = (cols[c] ?? '').trim();
    }
    rows.push(obj);
  }
  return { headers, rows };
}

const num = (v: string | undefined) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export function detectarTipoDatasetPorNombreOColumnas(
  fileName: string,
  headers: string[]
): DatasetFileMeta['key'] | null {
  const lower = fileName.toLowerCase();
  const hSet = new Set(headers.map((h) => h.toLowerCase()));

  if (lower.includes('catalogo') || (hSet.has('codigo_barras') && hSet.has('ubic_sala_m1-m3'))) return 'catalogo';
  if (lower.includes('cierres_caja') || (hSet.has('cajero') && hSet.has('anulaciones_monto'))) return 'cierres_caja';
  if (lower.includes('conteos_fisicos') || hSet.has('mes_conteo')) return 'conteos_fisicos';
  if (lower.includes('cxc_antiguedad') || hSet.has('mas_de_90_dias')) return 'cxc_antiguedad_mensual';
  if (lower.includes('cxc_movimientos') || (hSet.has('cliente') && hSet.has('tipo') && hSet.has('monto'))) return 'cxc_movimientos';
  if (lower.includes('empleados') || hSet.has('salario_mensual_pactado')) return 'empleados';
  if (lower.includes('facturas_proveedor') || hSet.has('iva_credito')) return 'facturas_proveedor';
  if (lower.includes('gastos_operativos') || (hSet.has('concepto') && hSet.has('monto'))) return 'gastos_operativos';
  if (lower.includes('inventario_mensual') || hSet.has('stock_bodega')) return 'inventario_mensual';
  if (lower.includes('liquidacion_tarjetas') || hSet.has('total_lote_terminal')) return 'liquidacion_tarjetas';
  if (lower.includes('mermas') || (hSet.has('motivo') && hSet.has('costo_total'))) return 'mermas';
  if (lower.includes('ordenes_y_recepciones') || hSet.has('orden_compra')) return 'ordenes_y_recepciones';
  if (lower.includes('pagos_proveedor') || hSet.has('recargo_por_mora')) return 'pagos_proveedor';
  if (lower.includes('planilla_mensual') || hSet.has('salario_minimo_vigente_comercio')) return 'planilla_mensual';
  if (lower.includes('proveedores') || hSet.has('plazo_credito_dias')) return 'proveedores';
  if (lower.includes('quiebres_mensual') || hSet.has('dias_con_quiebre')) return 'quiebres_mensual';
  if (lower.includes('reposicion_mensual') || hSet.has('origen_bodega')) return 'reposicion_mensual';
  if (lower.includes('ventas_diarias_sku') || (hSet.has('fecha') && hSet.has('unidades_perdidas_quiebre'))) return 'ventas_diarias_sku';
  if (lower.includes('ventas_diarias') || hSet.has('iva_debito')) return 'ventas_diarias';
  if (lower.includes('ventas_mensual_sku') || hSet.has('venta_bruta_iva_incl')) return 'ventas_mensual_sku';
  return null;
}

export function mapRowsToDataset(
  key: DatasetKey,
  rows: Record<string, string>[]
): Partial<CeibaCsvBundle> {
  switch (key) {
    case 'catalogo':
      return {
        catalogo: rows.map((r) => ({
          sku: r.sku,
          codigo_barras: r.codigo_barras,
          nombre: r.nombre,
          categoria: r.categoria,
          familia: r.familia,
          marca: r.marca,
          presentacion: r.presentacion,
          proveedor_id: r.proveedor_id,
          proveedor: r.proveedor,
          costo_inicial: num(r.costo_inicial),
          precio_inicial: num(r.precio_inicial),
          vida_util_dias: num(r.vida_util_dias),
          unidades_por_caja: num(r.unidades_por_caja),
          stock_minimo_sistema: num(r.stock_minimo_sistema),
          stock_maximo_sistema: num(r.stock_maximo_sistema),
          capacidad_en_sala: num(r.capacidad_en_sala),
          perecedero: r.perecedero,
          ubic_sala_M1_M3: r['ubic_sala_M1-M3'] || 'G01-A-N3',
          ubic_sala_M4_M6: r['ubic_sala_M4-M6'] || 'G01-A-N3',
          ubic_sala_M7_M9: r['ubic_sala_M7-M9'] || 'G01-A-N3',
          ubic_sala_M10_M12: r['ubic_sala_M10-M12'] || 'G01-A-N3',
          ubic_bodega_M1_M3: r['ubic_bodega_M1-M3'] || 'B1-N1',
          ubic_bodega_M4_M6: r['ubic_bodega_M4-M6'] || 'B1-N1',
          ubic_bodega_M7_M9: r['ubic_bodega_M7-M9'] || 'B1-N1',
          ubic_bodega_M10_M12: r['ubic_bodega_M10-M12'] || 'B1-N1'
        }))
      };
    case 'proveedores':
      return {
        proveedores: rows.map((r) => ({
          proveedor_id: r.proveedor_id,
          proveedor: r.proveedor,
          plazo_credito_dias: num(r.plazo_credito_dias),
          tiempo_entrega_prometido_dias: num(r.tiempo_entrega_prometido_dias)
        }))
      };
    case 'empleados':
      return {
        empleados: rows.map((r) => ({
          emp_id: r.emp_id,
          nombre: r.nombre,
          cargo: r.cargo,
          area: r.area,
          fecha_ingreso: r.fecha_ingreso,
          salario_mensual_pactado: num(r.salario_mensual_pactado),
          fecha_salida: r.fecha_salida,
          estado_2025: r.estado_2025,
          contrato: r.contrato,
          jornada: r.jornada
        }))
      };
    case 'planilla_mensual':
      return {
        planilla_mensual: rows.map((r) => ({
          mes: num(r.mes),
          emp_id: r.emp_id,
          nombre: r.nombre,
          cargo: r.cargo,
          dias_pagados: num(r.dias_pagados),
          salario_minimo_vigente_comercio: num(r.salario_minimo_vigente_comercio),
          salario_mensual_pagado: num(r.salario_mensual_pagado),
          salario_devengado: num(r.salario_devengado),
          horas_extra: num(r.horas_extra),
          pago_horas_extra: num(r.pago_horas_extra),
          recargo_30_vacaciones: num(r.recargo_30_vacaciones),
          aguinaldo: num(r.aguinaldo),
          total_sujeto_a_cotizacion: num(r.total_sujeto_a_cotizacion),
          isss_empleado_3pct: num(r.isss_empleado_3pct),
          afp_empleado_7_25pct: num(r.afp_empleado_7_25pct),
          retencion_renta: num(r.retencion_renta),
          neto_a_pagar: num(r.neto_a_pagar),
          isss_patronal_7_5pct: num(r.isss_patronal_7_5pct),
          afp_patronal_8_75pct: num(r.afp_patronal_8_75pct),
          insaforp_1pct: num(r.insaforp_1pct),
          costo_total_empresa: num(r.costo_total_empresa)
        }))
      };
    case 'ventas_mensual_sku':
      return {
        ventas_mensual_sku: rows.map((r) => ({
          mes: num(r.mes),
          sku: r.sku,
          nombre: r.nombre,
          categoria: r.categoria,
          unidades: num(r.unidades),
          venta_bruta_iva_incl: num(r.venta_bruta_iva_incl),
          venta_neta_sin_iva: num(r.venta_neta_sin_iva),
          costo_iva_incl: num(r.costo_iva_incl),
          unidades_perdidas_quiebre: num(r.unidades_perdidas_quiebre),
          venta_perdida_estimada: num(r.venta_perdida_estimada)
        }))
      };
    case 'ventas_diarias':
      return {
        ventas_diarias: rows.map((r) => ({
          fecha: r.fecha,
          mes: num(r.mes),
          dia_semana: r.dia_semana,
          tickets: num(r.tickets),
          venta_bruta: num(r.venta_bruta),
          efectivo: num(r.efectivo),
          tarjeta: num(r.tarjeta),
          transferencia: num(r.transferencia),
          billetera_movil: num(r.billetera_movil),
          fiado: num(r.fiado),
          venta_neta_sin_iva: num(r.venta_neta_sin_iva),
          iva_debito: num(r.iva_debito)
        }))
      };
    case 'quiebres_mensual':
      return {
        quiebres_mensual: rows.map((r) => ({
          mes: num(r.mes),
          sku: r.sku,
          nombre: r.nombre,
          unidades_no_vendidas: num(r.unidades_no_vendidas),
          venta_perdida_estimada: num(r.venta_perdida_estimada),
          dias_con_quiebre: num(r.dias_con_quiebre)
        }))
      };
    case 'inventario_mensual':
      return {
        inventario_mensual: rows.map((r) => ({
          mes: num(r.mes),
          sku: r.sku,
          stock_bodega: num(r.stock_bodega),
          stock_sala: num(r.stock_sala),
          stock_total_fisico: num(r.stock_total_fisico),
          valor_a_costo: num(r.valor_a_costo)
        }))
      };
    case 'reposicion_mensual':
      return {
        reposicion_mensual: rows.map((r) => ({
          mes: num(r.mes),
          sku: r.sku,
          origen_bodega: r.origen_bodega,
          destino_sala: r.destino_sala,
          lineas: num(r.lineas),
          unidades: num(r.unidades),
          metros_estimados: num(r.metros_estimados)
        }))
      };
    case 'mermas':
      return {
        mermas: rows.map((r) => ({
          fecha: r.fecha,
          mes: num(r.mes),
          sku: r.sku,
          nombre: r.nombre,
          categoria: r.categoria,
          ubicacion: r.ubicacion,
          cantidad: num(r.cantidad),
          motivo: r.motivo,
          costo_unit: num(r.costo_unit),
          costo_total: num(r.costo_total)
        }))
      };
    case 'conteos_fisicos':
      return {
        conteos_fisicos: rows.map((r) => ({
          mes_conteo: num(r.mes_conteo),
          sku: r.sku,
          nombre: r.nombre,
          existencia_sistema: num(r.existencia_sistema),
          existencia_fisica: num(r.existencia_fisica),
          diferencia: num(r.diferencia),
          valor_diferencia: num(r.valor_diferencia)
        }))
      };
    case 'cierres_caja':
      return {
        cierres_caja: rows.map((r) => ({
          fecha: r.fecha,
          mes: num(r.mes),
          turno: r.turno,
          caja: r.caja,
          cajero: r.cajero,
          fondo_inicial: num(r.fondo_inicial),
          tickets: num(r.tickets),
          ventas_efectivo: num(r.ventas_efectivo),
          ventas_tarjeta: num(r.ventas_tarjeta),
          ventas_transferencia: num(r.ventas_transferencia),
          ventas_billetera: num(r.ventas_billetera),
          ventas_fiado: num(r.ventas_fiado),
          retiros_y_gastos_registrados: num(r.retiros_y_gastos_registrados),
          efectivo_esperado: num(r.efectivo_esperado),
          efectivo_contado: num(r.efectivo_contado),
          diferencia: num(r.diferencia),
          resultado: r.resultado,
          anulaciones_cantidad: num(r.anulaciones_cantidad),
          anulaciones_monto: num(r.anulaciones_monto)
        }))
      };
    case 'liquidacion_tarjetas':
      return {
        liquidacion_tarjetas: rows.map((r) => ({
          fecha_venta: r.fecha_venta,
          mes: num(r.mes),
          lote: r.lote,
          ventas_tarjeta_sistema: num(r.ventas_tarjeta_sistema),
          total_lote_terminal: num(r.total_lote_terminal),
          tasa_comision: num(r.tasa_comision),
          comision: num(r.comision),
          iva_comision: num(r.iva_comision),
          neto_esperado: num(r.neto_esperado),
          fecha_deposito_esperada: r.fecha_deposito_esperada,
          deposito_recibido: num(r.deposito_recibido),
          diferencia: num(r.diferencia),
          estado: r.estado
        }))
      };
    case 'cxc_antiguedad_mensual':
      return {
        cxc_antiguedad_mensual: rows.map((r) => ({
          mes: num(r.mes),
          cliente: r.cliente,
          d0_30: num(r['0_30_dias']),
          d31_60: num(r['31_60_dias']),
          d61_90: num(r['61_90_dias']),
          d90_plus: num(r['mas_de_90_dias']),
          saldo_total: num(r.saldo_total)
        }))
      };
    case 'ordenes_y_recepciones':
      return {
        ordenes_y_recepciones: rows.map((r) => ({
          orden_compra: r.orden_compra,
          fecha_orden: r.fecha_orden,
          proveedor_id: r.proveedor_id,
          sku: r.sku,
          tipo_compra: r.tipo_compra,
          qty_pedida: num(r.qty_pedida),
          costo_unitario: num(r.costo_unitario),
          fecha_prometida: r.fecha_prometida,
          fecha_recepcion: r.fecha_recepcion,
          dias_tarde: num(r.dias_tarde),
          qty_registrada: num(r.qty_registrada),
          faltante_detectado: num(r.faltante_detectado),
          costo_total_registrado: num(r.costo_total_registrado)
        }))
      };
    case 'facturas_proveedor':
      return {
        facturas_proveedor: rows.map((r) => ({
          factura: r.factura,
          proveedor_id: r.proveedor_id,
          fecha_factura: r.fecha_factura,
          mes: num(r.mes),
          subtotal: num(r.subtotal),
          iva_credito: num(r.iva_credito),
          total: num(r.total),
          plazo_dias: num(r.plazo_dias),
          vence: r.vence
        }))
      };
    case 'pagos_proveedor':
      return {
        pagos_proveedor: rows.map((r) => ({
          pago: r.pago,
          fecha_pago: r.fecha_pago,
          factura: r.factura,
          proveedor_id: r.proveedor_id,
          monto_factura: num(r.monto_factura),
          recargo_por_mora: num(r.recargo_por_mora),
          monto_pagado: num(r.monto_pagado),
          forma_pago: r.forma_pago,
          dias_despues_del_vencimiento: num(r.dias_despues_del_vencimiento)
        }))
      };
    case 'gastos_operativos':
      return {
        gastos_operativos: rows.map((r) => ({
          mes: num(r.mes),
          concepto: r.concepto,
          monto: num(r.monto)
        }))
      };
  }
}

export async function cargarBundleCsvInicial(): Promise<CeibaCsvBundle> {
  const bundle: CeibaCsvBundle = {
    catalogo: [],
    empleados: [],
    proveedores: [],
    ventas_mensual_sku: [],
    quiebres_mensual: [],
    mermas: [],
    conteos_fisicos: [],
    cierres_caja: [],
    liquidacion_tarjetas: [],
    cxc_antiguedad_mensual: [],
    ordenes_y_recepciones: [],
    facturas_proveedor: [],
    pagos_proveedor: [],
    planilla_mensual: [],
    gastos_operativos: [],
    inventario_mensual: [],
    reposicion_mensual: [],
    ventas_diarias: [],
    meta: {}
  };

  const now = new Date().toLocaleTimeString();

  await Promise.all(
    CSV_ASSET_CATALOG.map(async (item) => {
      if (!item.autoload) {
        bundle.meta[item.key] = {
          ...item,
          rows: item.key === 'ventas_diarias_sku' ? 90763 : 2111,
          status: 'omitido_por_tamano',
          lastUpdated: 'Bajo demanda'
        };
        return;
      }
      try {
        const res = await fetch(item.url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        const { rows } = parseCsvRecords(text);
        const mapped = mapRowsToDataset(item.key as DatasetKey, rows);
        Object.assign(bundle, mapped);
        bundle.meta[item.key] = {
          ...item,
          rows: rows.length,
          status: 'cargado',
          lastUpdated: now
        };
      } catch {
        bundle.meta[item.key] = {
          ...item,
          rows: 0,
          status: 'error',
          lastUpdated: 'Error de lectura'
        };
      }
    })
  );

  return bundle;
}
