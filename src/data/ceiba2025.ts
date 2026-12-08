export interface MesResumen {
  mesIndex: number; // 1..12
  mes: string;
  trimestre: 1 | 2 | 3 | 4;
  ventasBrutas: number;
  ventasNetas: number;
  tickets: number;
  ticketPromedio: number;
  efectivo: number;
  tarjeta: number;
  transferencia: number;
  billetera: number;
  fiado: number;
  ventaNoRealizada: number;
  costoVendido: number;
  mermaRegistradaSinIva: number;
  mermaAjusteConteo: number;
  mermaHumedadPlaga: number;
  mermaRoturaDano: number;
  mermaVencimiento: number;
  mermaTotalConIva: number;
  planillaCostoEmpresa: number;
  gastosOperativos: number;
  comisionTarjetasSinIva: number;
  comisionTarjetasConIva: number;
  tasaComisionTarjeta: number;
  depositosTarjetaRecibidos: number;
  diferenciaTarjeta: number;
  lotesSinDeposito: number;
  contracargos: number;
  turnosCaja: number;
  efectivoEsperadoCaja: number;
  faltantesCaja: number;
  sobrantesCaja: number;
  diferenciaNetaCaja: number;
  turnosConFaltante: number;
  anulacionesCantidad: number;
  anulacionesMonto: number;
  recargosMoraProveedores: number;
  utilidadAntesImpuestos: number;
  utilidadEsperadaMin: number; // 6% de ventas netas
  utilidadEsperadaMax: number; // 8% de ventas netas
  salariosDevengados: number;
  horasExtra: number;
  aguinaldo: number;
  cuotasPatronales: number;
  salarioMinimoVigente: number;
}

export interface CategoriaResumen {
  categoria: string;
  ventasConIva: number;
  margenBrutoPct: number;
  mermaCostoConIva: number;
  mermaSobreVentasPct: number;
  ventaNoRealizada: number;
  mueblesAsignadosT4: string;
}

export interface SkuCatalogo {
  sku: string;
  codigoBarras: string;
  nombre: string;
  marca: string;
  categoria: string;
  proveedorId: string;
  precioVenta: number;
  costoUnitario: number;
  esPerecedero: boolean;
  diasVidaUtil: number;
  stockActual: number;
  minimoActual: number;
  maximoActual: number;
  minimoDinamicoSugerido: number;
  ubicacionSala: string;
  nivelSala: 'N1' | 'N2' | 'N3' | 'N4' | 'N5';
  frentes: number;
  ubicacionBodega: string;
  nivelBodega: 'N1' | 'N2' | 'N3' | 'N4';
  rotacionABC: 'A' | 'B' | 'C' | 'D';
  unidadesVendidasTrimestre: number;
  ventaNoRealizadaAnual: number;
  diasAgotadoGondola: number;
  mermaAnualCosto: number;
  mermaAnualUnidades: number;
  lotes: LoteInventario[];
}

export interface LoteInventario {
  loteId: string;
  cantidad: number;
  fechaIngreso: string;
  fechaVencimiento: string;
  ubicacion: string;
}

export interface MuebleTrimestre {
  codigo: string;
  zona: 'Gondola' | 'Pared' | 'Cabecera' | 'Caja' | 'RefrigeradorSala' | 'BodegaEstante' | 'BodegaTarima' | 'BodegaFrio';
  trimestre: 1 | 2 | 3 | 4;
  categoria: string;
  ventasPorMetro: number;
  quiebrePorMetro: number;
  skusCount: number;
  skusSinMovimiento: number;
  unidadesRepuestas: number;
  mermaCosto: number;
}

export interface ClienteFiado {
  id: string;
  nombre: string;
  limiteCredito: number;
  d0_30: number;
  d31_60: number;
  d61_90: number;
  d90Plus: number;
  saldoTotal: number;
  bloqueadoPos: boolean;
  ultimoPago: string;
}

export interface ProveedorResumen {
  id: string;
  nombre: string;
  creditoDias: number;
  entregaPrometidaDias: number;
  comprasAnuales: number;
  facturas: number;
  diasAtrasoPromedio: number;
  lineasFaltanteSistema: number;
  lineasTotales: number;
  facturasConRecargo: number;
  recargosMora: number;
  descuentoProntoPago: string;
  observacionAuditoria: string;
}

export interface EmpleadoPlanilla {
  id: string;
  nombre: string;
  puesto: string;
  area: string;
  salarioPactadoEneSep: number;
  salarioAjustadoOctDic: number;
  fechaIngreso: string;
  estado: 'Activo' | 'Despedido';
  fechaSalida?: string;
}

export const RESUMEN_MENSUAL_2025: MesResumen[] = [
  {
    mesIndex: 1, mes: 'Enero', trimestre: 1,
    ventasBrutas: 83708, ventasNetas: 74078, tickets: 11388, ticketPromedio: 7.35,
    efectivo: 47618, tarjeta: 25717, transferencia: 4973, billetera: 2918, fiado: 2482,
    ventaNoRealizada: 2992, costoVendido: 56459, mermaRegistradaSinIva: 2269,
    mermaAjusteConteo: 423, mermaHumedadPlaga: 0, mermaRoturaDano: 247, mermaVencimiento: 1893, mermaTotalConIva: 2563,
    planillaCostoEmpresa: 7187, gastosOperativos: 3416,
    comisionTarjetasSinIva: 643, comisionTarjetasConIva: 726, tasaComisionTarjeta: 2.82,
    depositosTarjetaRecibidos: 23943, diferenciaTarjeta: -1048, lotesSinDeposito: 1, contracargos: 0,
    turnosCaja: 124, efectivoEsperadoCaja: 55998, faltantesCaja: 416, sobrantesCaja: 23, diferenciaNetaCaja: -393,
    turnosConFaltante: 33, anulacionesCantidad: 119, anulacionesMonto: 415,
    recargosMoraProveedores: 0, utilidadAntesImpuestos: 3711,
    utilidadEsperadaMin: 4445, utilidadEsperadaMax: 5926,
    salariosDevengados: 6130, horasExtra: 0, aguinaldo: 0, cuotasPatronales: 1057, salarioMinimoVigente: 365.00
  },
  {
    mesIndex: 2, mes: 'Febrero', trimestre: 1,
    ventasBrutas: 66857, ventasNetas: 59166, tickets: 9081, ticketPromedio: 7.36,
    efectivo: 38312, tarjeta: 20221, transferencia: 3992, billetera: 2313, fiado: 2020,
    ventaNoRealizada: 2076, costoVendido: 45146, mermaRegistradaSinIva: 2366,
    mermaAjusteConteo: 433, mermaHumedadPlaga: 0, mermaRoturaDano: 240, mermaVencimiento: 2001, mermaTotalConIva: 2674,
    planillaCostoEmpresa: 7187, gastosOperativos: 3386,
    comisionTarjetasSinIva: 506, comisionTarjetasConIva: 571, tasaComisionTarjeta: 2.82,
    depositosTarjetaRecibidos: 18109, diferenciaTarjeta: -1540, lotesSinDeposito: 2, contracargos: 1,
    turnosCaja: 112, efectivoEsperadoCaja: 46143, faltantesCaja: 807, sobrantesCaja: 22, diferenciaNetaCaja: -785,
    turnosConFaltante: 32, anulacionesCantidad: 103, anulacionesMonto: 356,
    recargosMoraProveedores: 116, utilidadAntesImpuestos: -327,
    utilidadEsperadaMin: 3550, utilidadEsperadaMax: 4733,
    salariosDevengados: 6130, horasExtra: 0, aguinaldo: 0, cuotasPatronales: 1057, salarioMinimoVigente: 365.00
  },
  {
    mesIndex: 3, mes: 'Marzo', trimestre: 1,
    ventasBrutas: 82375, ventasNetas: 72898, tickets: 11049, ticketPromedio: 7.46,
    efectivo: 46171, tarjeta: 25727, transferencia: 5092, billetera: 2901, fiado: 2484,
    ventaNoRealizada: 2942, costoVendido: 55823, mermaRegistradaSinIva: 3045,
    mermaAjusteConteo: 1338, mermaHumedadPlaga: 0, mermaRoturaDano: 266, mermaVencimiento: 1837, mermaTotalConIva: 3440,
    planillaCostoEmpresa: 7187, gastosOperativos: 3457,
    comisionTarjetasSinIva: 643, comisionTarjetasConIva: 726, tasaComisionTarjeta: 2.82,
    depositosTarjetaRecibidos: 24790, diferenciaTarjeta: -184, lotesSinDeposito: 0, contracargos: 2,
    turnosCaja: 124, efectivoEsperadoCaja: 54872, faltantesCaja: 1248, sobrantesCaja: 23, diferenciaNetaCaja: -1225,
    turnosConFaltante: 45, anulacionesCantidad: 139, anulacionesMonto: 487,
    recargosMoraProveedores: 154, utilidadAntesImpuestos: 1364,
    utilidadEsperadaMin: 4374, utilidadEsperadaMax: 5832,
    salariosDevengados: 6130, horasExtra: 0, aguinaldo: 0, cuotasPatronales: 1057, salarioMinimoVigente: 365.00
  },
  {
    mesIndex: 4, mes: 'Abril', trimestre: 2,
    ventasBrutas: 84510, ventasNetas: 74787, tickets: 11539, ticketPromedio: 7.32,
    efectivo: 46880, tarjeta: 27142, transferencia: 5057, billetera: 2917, fiado: 2513,
    ventaNoRealizada: 3500, costoVendido: 57300, mermaRegistradaSinIva: 2072,
    mermaAjusteConteo: 520, mermaHumedadPlaga: 0, mermaRoturaDano: 277, mermaVencimiento: 1545, mermaTotalConIva: 2342,
    planillaCostoEmpresa: 7278, gastosOperativos: 3454,
    comisionTarjetasSinIva: 678, comisionTarjetasConIva: 766, tasaComisionTarjeta: 2.82,
    depositosTarjetaRecibidos: 26080, diferenciaTarjeta: -281, lotesSinDeposito: 0, contracargos: 4,
    turnosCaja: 120, efectivoEsperadoCaja: 55371, faltantesCaja: 1640, sobrantesCaja: 17, diferenciaNetaCaja: -1623,
    turnosConFaltante: 58, anulacionesCantidad: 255, anulacionesMonto: 1043,
    recargosMoraProveedores: 135, utilidadAntesImpuestos: 2247,
    utilidadEsperadaMin: 4487, utilidadEsperadaMax: 5983,
    salariosDevengados: 6130, horasExtra: 77, aguinaldo: 0, cuotasPatronales: 1071, salarioMinimoVigente: 365.00
  },
  {
    mesIndex: 5, mes: 'Mayo', trimestre: 2,
    ventasBrutas: 83061, ventasNetas: 73505, tickets: 11297, ticketPromedio: 7.35,
    efectivo: 46023, tarjeta: 26782, transferencia: 4911, billetera: 2945, fiado: 2399,
    ventaNoRealizada: 3362, costoVendido: 56346, mermaRegistradaSinIva: 2503,
    mermaAjusteConteo: 531, mermaHumedadPlaga: 9, mermaRoturaDano: 313, mermaVencimiento: 1976, mermaTotalConIva: 2829,
    planillaCostoEmpresa: 7187, gastosOperativos: 3523,
    comisionTarjetasSinIva: 670, comisionTarjetasConIva: 757, tasaComisionTarjeta: 2.83,
    depositosTarjetaRecibidos: 24956, diferenciaTarjeta: -1070, lotesSinDeposito: 1, contracargos: 2,
    turnosCaja: 124, efectivoEsperadoCaja: 54984, faltantesCaja: 1451, sobrantesCaja: 18, diferenciaNetaCaja: -1433,
    turnosConFaltante: 61, anulacionesCantidad: 245, anulacionesMonto: 1103,
    recargosMoraProveedores: 206, utilidadAntesImpuestos: 1637,
    utilidadEsperadaMin: 4410, utilidadEsperadaMax: 5880,
    salariosDevengados: 6130, horasExtra: 0, aguinaldo: 0, cuotasPatronales: 1057, salarioMinimoVigente: 365.00
  },
  {
    mesIndex: 6, mes: 'Junio', trimestre: 2,
    ventasBrutas: 79710, ventasNetas: 70540, tickets: 10873, ticketPromedio: 7.33,
    efectivo: 42772, tarjeta: 26845, transferencia: 4889, billetera: 2808, fiado: 2396,
    ventaNoRealizada: 3067, costoVendido: 54498, mermaRegistradaSinIva: 3025,
    mermaAjusteConteo: 1374, mermaHumedadPlaga: 6, mermaRoturaDano: 227, mermaVencimiento: 1811, mermaTotalConIva: 3419,
    planillaCostoEmpresa: 7187, gastosOperativos: 3433,
    comisionTarjetasSinIva: 670, comisionTarjetasConIva: 757, tasaComisionTarjeta: 2.82,
    depositosTarjetaRecibidos: 26019, diferenciaTarjeta: -38, lotesSinDeposito: 0, contracargos: 1,
    turnosCaja: 120, efectivoEsperadoCaja: 50579, faltantesCaja: 1363, sobrantesCaja: 16, diferenciaNetaCaja: -1346,
    turnosConFaltante: 63, anulacionesCantidad: 233, anulacionesMonto: 946,
    recargosMoraProveedores: 195, utilidadAntesImpuestos: 184,
    utilidadEsperadaMin: 4232, utilidadEsperadaMax: 5643,
    salariosDevengados: 6130, horasExtra: 0, aguinaldo: 0, cuotasPatronales: 1057, salarioMinimoVigente: 408.80
  },
  {
    mesIndex: 7, mes: 'Julio', trimestre: 3,
    ventasBrutas: 85447, ventasNetas: 75617, tickets: 11642, ticketPromedio: 7.34,
    efectivo: 46456, tarjeta: 28132, transferencia: 5209, billetera: 3063, fiado: 2588,
    ventaNoRealizada: 3835, costoVendido: 58561, mermaRegistradaSinIva: 2191,
    mermaAjusteConteo: 530, mermaHumedadPlaga: 92, mermaRoturaDano: 228, mermaVencimiento: 1626, mermaTotalConIva: 2476,
    planillaCostoEmpresa: 7263, gastosOperativos: 3501,
    comisionTarjetasSinIva: 872, comisionTarjetasConIva: 985, tasaComisionTarjeta: 3.50,
    depositosTarjetaRecibidos: 27146, diferenciaTarjeta: 0, lotesSinDeposito: 0, contracargos: 0,
    turnosCaja: 124, efectivoEsperadoCaja: 55217, faltantesCaja: 1383, sobrantesCaja: 25, diferenciaNetaCaja: -1358,
    turnosConFaltante: 56, anulacionesCantidad: 244, anulacionesMonto: 962,
    recargosMoraProveedores: 110, utilidadAntesImpuestos: 1760,
    utilidadEsperadaMin: 4537, utilidadEsperadaMax: 6049,
    salariosDevengados: 6130, horasExtra: 0, aguinaldo: 0, cuotasPatronales: 1069, salarioMinimoVigente: 408.80
  },
  {
    mesIndex: 8, mes: 'Agosto', trimestre: 3,
    ventasBrutas: 98204, ventasNetas: 86906, tickets: 13304, ticketPromedio: 7.38,
    efectivo: 52569, tarjeta: 33286, transferencia: 5940, billetera: 3476, fiado: 2932,
    ventaNoRealizada: 6970, costoVendido: 67443, mermaRegistradaSinIva: 2586,
    mermaAjusteConteo: 566, mermaHumedadPlaga: 18, mermaRoturaDano: 287, mermaVencimiento: 2051, mermaTotalConIva: 2922,
    planillaCostoEmpresa: 7269, gastosOperativos: 3634,
    comisionTarjetasSinIva: 1030, comisionTarjetasConIva: 1164, tasaComisionTarjeta: 3.50,
    depositosTarjetaRecibidos: 30904, diferenciaTarjeta: -1164, lotesSinDeposito: 1, contracargos: 2,
    turnosCaja: 124, efectivoEsperadoCaja: 61562, faltantesCaja: 1947, sobrantesCaja: 27, diferenciaNetaCaja: -1920,
    turnosConFaltante: 54, anulacionesCantidad: 175, anulacionesMonto: 672,
    recargosMoraProveedores: 211, utilidadAntesImpuestos: 2813,
    utilidadEsperadaMin: 5214, utilidadEsperadaMax: 6952,
    salariosDevengados: 5958, horasExtra: 242, aguinaldo: 0, cuotasPatronales: 1069, salarioMinimoVigente: 408.80
  },
  {
    mesIndex: 9, mes: 'Septiembre', trimestre: 3,
    ventasBrutas: 84149, ventasNetas: 74468, tickets: 11332, ticketPromedio: 7.43,
    efectivo: 44655, tarjeta: 28873, transferencia: 5108, billetera: 2967, fiado: 2546,
    ventaNoRealizada: 3730, costoVendido: 57708, mermaRegistradaSinIva: 3208,
    mermaAjusteConteo: 1557, mermaHumedadPlaga: 142, mermaRoturaDano: 250, mermaVencimiento: 1676, mermaTotalConIva: 3625,
    planillaCostoEmpresa: 7187, gastosOperativos: 3448,
    comisionTarjetasSinIva: 895, comisionTarjetasConIva: 1011, tasaComisionTarjeta: 3.50,
    depositosTarjetaRecibidos: 27759, diferenciaTarjeta: -103, lotesSinDeposito: 0, contracargos: 1,
    turnosCaja: 120, efectivoEsperadoCaja: 53351, faltantesCaja: 1233, sobrantesCaja: 24, diferenciaNetaCaja: -1209,
    turnosConFaltante: 42, anulacionesCantidad: 110, anulacionesMonto: 397,
    recargosMoraProveedores: 130, utilidadAntesImpuestos: 683,
    utilidadEsperadaMin: 4468, utilidadEsperadaMax: 5957,
    salariosDevengados: 6130, horasExtra: 0, aguinaldo: 0, cuotasPatronales: 1057, salarioMinimoVigente: 408.80
  },
  {
    mesIndex: 10, mes: 'Octubre', trimestre: 4,
    ventasBrutas: 89976, ventasNetas: 79624, tickets: 12190, ticketPromedio: 7.38,
    efectivo: 47214, tarjeta: 31432, transferencia: 5493, billetera: 3188, fiado: 2648,
    ventaNoRealizada: 3823, costoVendido: 58694, mermaRegistradaSinIva: 2286,
    mermaAjusteConteo: 533, mermaHumedadPlaga: 30, mermaRoturaDano: 298, mermaVencimiento: 1723, mermaTotalConIva: 2583,
    planillaCostoEmpresa: 7324, gastosOperativos: 3583,
    comisionTarjetasSinIva: 973, comisionTarjetasConIva: 1100, tasaComisionTarjeta: 3.50,
    depositosTarjetaRecibidos: 30238, diferenciaTarjeta: -63, lotesSinDeposito: 0, contracargos: 1,
    turnosCaja: 124, efectivoEsperadoCaja: 56166, faltantesCaja: 1285, sobrantesCaja: 26, diferenciaNetaCaja: -1259,
    turnosConFaltante: 39, anulacionesCantidad: 106, anulacionesMonto: 374,
    recargosMoraProveedores: 181, utilidadAntesImpuestos: 5324,
    utilidadEsperadaMin: 4777, utilidadEsperadaMax: 6370,
    salariosDevengados: 6185, horasExtra: 0, aguinaldo: 0, cuotasPatronales: 1078, salarioMinimoVigente: 408.80
  },
  {
    mesIndex: 11, mes: 'Noviembre', trimestre: 4,
    ventasBrutas: 93922, ventasNetas: 83117, tickets: 12788, ticketPromedio: 7.34,
    efectivo: 48751, tarjeta: 33526, transferencia: 5612, billetera: 3249, fiado: 2784,
    ventaNoRealizada: 5052, costoVendido: 61337, mermaRegistradaSinIva: 2218,
    mermaAjusteConteo: 542, mermaHumedadPlaga: 0, mermaRoturaDano: 269, mermaVencimiento: 1696, mermaTotalConIva: 2507,
    planillaCostoEmpresa: 7252, gastosOperativos: 3475,
    comisionTarjetasSinIva: 1038, comisionTarjetasConIva: 1173, tasaComisionTarjeta: 3.50,
    depositosTarjetaRecibidos: 32239, diferenciaTarjeta: -79, lotesSinDeposito: 0, contracargos: 1,
    turnosCaja: 120, efectivoEsperadoCaja: 57933, faltantesCaja: 2066, sobrantesCaja: 21, diferenciaNetaCaja: -2045,
    turnosConFaltante: 40, anulacionesCantidad: 128, anulacionesMonto: 463,
    recargosMoraProveedores: 215, utilidadAntesImpuestos: 5535,
    utilidadEsperadaMin: 4987, utilidadEsperadaMax: 6649,
    salariosDevengados: 6185, horasExtra: 0, aguinaldo: 0, cuotasPatronales: 1067, salarioMinimoVigente: 408.80
  },
  {
    mesIndex: 12, mes: 'Diciembre', trimestre: 4,
    ventasBrutas: 115128, ventasNetas: 101883, tickets: 15500, ticketPromedio: 7.43,
    efectivo: 59051, tarjeta: 41712, transferencia: 6902, billetera: 4022, fiado: 3440,
    ventaNoRealizada: 14614, costoVendido: 75339, mermaRegistradaSinIva: 2780,
    mermaAjusteConteo: 1413, mermaHumedadPlaga: 0, mermaRoturaDano: 227, mermaVencimiento: 1501, mermaTotalConIva: 3141,
    planillaCostoEmpresa: 10986, gastosOperativos: 3406,
    comisionTarjetasSinIva: 1292, comisionTarjetasConIva: 1459, tasaComisionTarjeta: 3.50,
    depositosTarjetaRecibidos: 40167, diferenciaTarjeta: -36, lotesSinDeposito: 0, contracargos: 1,
    turnosCaja: 124, efectivoEsperadoCaja: 67671, faltantesCaja: 424, sobrantesCaja: 27, diferenciaNetaCaja: -397,
    turnosConFaltante: 39, anulacionesCantidad: 137, anulacionesMonto: 495,
    recargosMoraProveedores: 233, utilidadAntesImpuestos: 7451,
    utilidadEsperadaMin: 6113, utilidadEsperadaMax: 8151,
    salariosDevengados: 6185, horasExtra: 262, aguinaldo: 3427, cuotasPatronales: 1112, salarioMinimoVigente: 408.80
  }
];

export const CATEGORIAS_2025: CategoriaResumen[] = [
  { categoria: 'Bebidas', ventasConIva: 200157, margenBrutoPct: 31.2, mermaCostoConIva: 1121, mermaSobreVentasPct: 0.6, ventaNoRealizada: 13212, mueblesAsignadosT4: 'G01, R1, R3, R4, R5, E1' },
  { categoria: 'Granos y básicos', ventasConIva: 157101, margenBrutoPct: 14.4, mermaCostoConIva: 344, mermaSobreVentasPct: 0.2, ventaNoRealizada: 2929, mueblesAsignadosT4: 'G04, G05, P7, P8' },
  { categoria: 'Lácteos y huevos', ventasConIva: 144115, margenBrutoPct: 18.1, mermaCostoConIva: 7611, mermaSobreVentasPct: 5.3, ventaNoRealizada: 9355, mueblesAsignadosT4: 'R1, R2, F1, F2, F3' },
  { categoria: 'Aseo del hogar', ventasConIva: 104272, margenBrutoPct: 22.3, mermaCostoConIva: 826, mermaSobreVentasPct: 0.8, ventaNoRealizada: 1890, mueblesAsignadosT4: 'G10, G11, G12' },
  { categoria: 'Aceites, enlatados y salsas', ventasConIva: 92995, margenBrutoPct: 17.9, mermaCostoConIva: 521, mermaSobreVentasPct: 0.6, ventaNoRealizada: 3546, mueblesAsignadosT4: 'G06, G07, G08' },
  { categoria: 'Snacks y dulces', ventasConIva: 88043, margenBrutoPct: 36.2, mermaCostoConIva: 1417, mermaSobreVentasPct: 1.6, ventaNoRealizada: 7617, mueblesAsignadosT4: 'Z1, Z2, Z3, E2, E3' },
  { categoria: 'Bebé', ventasConIva: 72970, margenBrutoPct: 21.9, mermaCostoConIva: 276, mermaSobreVentasPct: 0.4, ventaNoRealizada: 3160, mueblesAsignadosT4: 'P3, P4' },
  { categoria: 'Cuidado personal', ventasConIva: 62643, margenBrutoPct: 29.1, mermaCostoConIva: 544, mermaSobreVentasPct: 0.9, ventaNoRealizada: 931, mueblesAsignadosT4: 'P1, P2' },
  { categoria: 'Panadería y galletas', ventasConIva: 60140, margenBrutoPct: 25.7, mermaCostoConIva: 21659, mermaSobreVentasPct: 36.0, ventaNoRealizada: 10688, mueblesAsignadosT4: 'G07, P1, B3, B5' },
  { categoria: 'Café y desayuno', ventasConIva: 46915, margenBrutoPct: 24.7, mermaCostoConIva: 176, mermaSobreVentasPct: 0.4, ventaNoRealizada: 1127, mueblesAsignadosT4: 'G09, P5' },
  { categoria: 'Papelería y varios', ventasConIva: 17695, margenBrutoPct: 37.8, mermaCostoConIva: 28, mermaSobreVentasPct: 0.2, ventaNoRealizada: 1507, mueblesAsignadosT4: 'P6, E4' }
];

export const CLIENTES_FIADO_2025: ClienteFiado[] = [
  { id: 'CXC-01', nombre: 'Vulcanizadora Rápida', limiteCredito: 400, d0_30: 139, d31_60: 57, d61_90: 48, d90Plus: 677, saldoTotal: 921, bloqueadoPos: true, ultimoPago: '2025-09-15' },
  { id: 'CXC-02', nombre: 'Cancha Los Pinos', limiteCredito: 400, d0_30: 74, d31_60: 114, d61_90: 154, d90Plus: 575, saldoTotal: 916, bloqueadoPos: true, ultimoPago: '2025-09-20' },
  { id: 'CXC-03', nombre: 'Taller El Cholo', limiteCredito: 350, d0_30: 109, d31_60: 124, d61_90: 152, d90Plus: 514, saldoTotal: 899, bloqueadoPos: true, ultimoPago: '2025-09-10' },
  { id: 'CXC-04', nombre: 'Familia Rivas', limiteCredito: 350, d0_30: 146, d31_60: 101, d61_90: 95, d90Plus: 539, saldoTotal: 880, bloqueadoPos: true, ultimoPago: '2025-08-30' },
  { id: 'CXC-05', nombre: 'Familia Menjívar', limiteCredito: 300, d0_30: 205, d31_60: 0, d61_90: 0, d90Plus: 0, saldoTotal: 205, bloqueadoPos: false, ultimoPago: '2025-12-15' },
  { id: 'CXC-06', nombre: 'Escuela Santa Lucía', limiteCredito: 400, d0_30: 158, d31_60: 18, d61_90: 0, d90Plus: 0, saldoTotal: 176, bloqueadoPos: false, ultimoPago: '2025-12-12' },
  { id: 'CXC-07', nombre: 'Iglesia Betania', limiteCredito: 300, d0_30: 126, d31_60: 28, d61_90: 0, d90Plus: 0, saldoTotal: 154, bloqueadoPos: false, ultimoPago: '2025-12-10' },
  { id: 'CXC-08', nombre: 'Otros clientes al día (8 cuentas)', limiteCredito: 800, d0_30: 457, d31_60: 49, d61_90: 0, d90Plus: 0, saldoTotal: 507, bloqueadoPos: false, ultimoPago: '2025-12-18' }
];

export const PROVEEDORES_2025: ProveedorResumen[] = [
  {
    id: 'S01', nombre: 'Distribuidora Campo Real', creditoDias: 15, entregaPrometidaDias: 3,
    comprasAnuales: 131522, facturas: 166, diasAtrasoPromedio: 0.21,
    lineasFaltanteSistema: 0, lineasTotales: 1044, facturasConRecargo: 0, recargosMora: 0,
    descuentoProntoPago: 'Sin descuento pactado',
    observacionAuditoria: 'Granos y básicos: cumple crédito; auditar recepción física contra OC.'
  },
  {
    id: 'S02', nombre: 'Alimentos Casa Nova', creditoDias: 30, entregaPrometidaDias: 4,
    comprasAnuales: 78676, facturas: 118, diasAtrasoPromedio: 0.26,
    lineasFaltanteSistema: 0, lineasTotales: 629, facturasConRecargo: 26, recargosMora: 189,
    descuentoProntoPago: '2% si paga ≤ 10 días ($1,574 ahorro potencial/año)',
    observacionAuditoria: 'Se pierden descuentos 2% y además se pagan 26 facturas con recargo por mora ($189).'
  },
  {
    id: 'S03', nombre: 'Lácteos Fresquita', creditoDias: 8, entregaPrometidaDias: 1,
    comprasAnuales: 123834, facturas: 356, diasAtrasoPromedio: 0.58,
    lineasFaltanteSistema: 0, lineasTotales: 2244, facturasConRecargo: 0, recargosMora: 0,
    descuentoProntoPago: 'Negociar devolución de vencidos / crédito a 15d',
    observacionAuditoria: 'Mayor frecuencia (356 facturas, 2,244 líneas) y mayor atraso de entrega (0.58 d); lácteos suman $7,611 de merma.'
  },
  {
    id: 'S04', nombre: 'Embotelladora Volcán', creditoDias: 8, entregaPrometidaDias: 2,
    comprasAnuales: 138076, facturas: 186, diasAtrasoPromedio: 0.13,
    lineasFaltanteSistema: 0, lineasTotales: 814, facturasConRecargo: 0, recargosMora: 0,
    descuentoProntoPago: 'Renegociar crédito de 8d a 15d o rappel por volumen ($138k/año)',
    observacionAuditoria: 'Proveedor #1 en monto; genera quiebres frecuentes en cerveza retornable/lata ($4,846 venta perdida).'
  },
  {
    id: 'S05', nombre: 'Snacks y Dulces Crujitos', creditoDias: 15, entregaPrometidaDias: 3,
    comprasAnuales: 76669, facturas: 108, diasAtrasoPromedio: 0.21,
    lineasFaltanteSistema: 0, lineasTotales: 731, facturasConRecargo: 61, recargosMora: 640,
    descuentoProntoPago: 'Eliminar mora (56% de facturas pagadas tarde)',
    observacionAuditoria: '61 de 108 facturas con recargo ($640) y alta venta perdida en Papas 90g (196 días agotado).'
  },
  {
    id: 'S06', nombre: 'Aseo y Hogar Blanca', creditoDias: 30, entregaPrometidaDias: 3,
    comprasAnuales: 127154, facturas: 141, diasAtrasoPromedio: 0.25,
    lineasFaltanteSistema: 0, lineasTotales: 1150, facturasConRecargo: 79, recargosMora: 1058,
    descuentoProntoPago: '56% de facturas pagadas con recargo ($1,058/año)',
    observacionAuditoria: 'Mayor fuga por mora ($1,058); tiene 30 días de crédito pero administración paga tarde por falta de flujo/agenda.'
  },
  {
    id: 'S07', nombre: 'Mayorista Central', creditoDias: 0, entregaPrometidaDias: 2,
    comprasAnuales: 103572, facturas: 101, diasAtrasoPromedio: 0.13,
    lineasFaltanteSistema: 0, lineasTotales: 777, facturasConRecargo: 0, recargosMora: 0,
    descuentoProntoPago: 'Pago de contado (0 días); negociar línea de crédito 15d',
    observacionAuditoria: 'Consume liquidez inmediata (se paga hasta con efectivo de caja, distorsionando arqueos).'
  },
  {
    id: 'S08', nombre: 'Panificadora Pan Real', creditoDias: 7, entregaPrometidaDias: 1,
    comprasAnuales: 45785, facturas: 303, diasAtrasoPromedio: 0.39,
    lineasFaltanteSistema: 0, lineasTotales: 679, facturasConRecargo: 0, recargosMora: 0,
    descuentoProntoPago: 'Exigir política de cambio/devolución de pan vencido (consignación)',
    observacionAuditoria: 'Crítico: $45,785 comprados y $21,659 de merma en Panadería/Tortillas (~47% sobre compras). Auditar entregas y bajar mínimos.'
  }
];

export const EMPLEADOS_2025: EmpleadoPlanilla[] = [
  { id: 'EMP-01', nombre: 'Carlos Méndez', puesto: 'Gerente de tienda', area: 'Administración', salarioPactadoEneSep: 950, salarioAjustadoOctDic: 950, fechaIngreso: '2021-01-15', estado: 'Activo' },
  { id: 'EMP-02', nombre: 'Silvia Morales', puesto: 'Contadora y administración', area: 'Administración', salarioPactadoEneSep: 720, salarioAjustadoOctDic: 720, fechaIngreso: '2021-02-01', estado: 'Activo' },
  { id: 'EMP-03', nombre: 'Roberto Alas', puesto: 'Jefe de bodega', area: 'Bodega', salarioPactadoEneSep: 560, salarioAjustadoOctDic: 560, fechaIngreso: '2021-05-10', estado: 'Activo' },
  { id: 'EMP-04', nombre: 'Marcos Pérez', puesto: 'Bodeguero', area: 'Bodega', salarioPactadoEneSep: 430, salarioAjustadoOctDic: 430, fechaIngreso: '2022-04-01', estado: 'Activo' },
  { id: 'EMP-05', nombre: 'Ana Vásquez', puesto: 'Encargada de compras y proveedores', area: 'Compras', salarioPactadoEneSep: 600, salarioAjustadoOctDic: 600, fechaIngreso: '2021-06-01', estado: 'Activo' },
  { id: 'EMP-06', nombre: 'Lucía Ramírez', puesto: 'Cajera', area: 'Caja', salarioPactadoEneSep: 430, salarioAjustadoOctDic: 430, fechaIngreso: '2022-01-12', estado: 'Activo' },
  { id: 'EMP-07', nombre: 'Cajero Despedido (18 Ago)', puesto: 'Cajero', area: 'Caja', salarioPactadoEneSep: 430, salarioAjustadoOctDic: 0, fechaIngreso: '2022-03-18', estado: 'Despedido', fechaSalida: '2025-08-18' },
  { id: 'EMP-08', nombre: 'Rosa Elena Guardado', puesto: 'Cajera (reemplazo Sep)', area: 'Caja', salarioPactadoEneSep: 430, salarioAjustadoOctDic: 430, fechaIngreso: '2025-09-01', estado: 'Activo' },
  { id: 'EMP-09', nombre: 'José Martínez', puesto: 'Cajero', area: 'Caja', salarioPactadoEneSep: 430, salarioAjustadoOctDic: 430, fechaIngreso: '2023-02-15', estado: 'Activo' },
  { id: 'EMP-10', nombre: 'Karla Mejía', puesto: 'Cajera (bajo mínimo Jun–Sep)', area: 'Caja', salarioPactadoEneSep: 400, salarioAjustadoOctDic: 408.80, fechaIngreso: '2023-07-01', estado: 'Activo' },
  { id: 'EMP-11', nombre: 'Daniel Ortiz', puesto: 'Auxiliar de góndola (bajo mínimo Jun–Sep)', area: 'Sala', salarioPactadoEneSep: 390, salarioAjustadoOctDic: 408.80, fechaIngreso: '2024-01-10', estado: 'Activo' },
  { id: 'EMP-12', nombre: 'Sofía Castro', puesto: 'Auxiliar de góndola (bajo mínimo Jun–Sep)', area: 'Sala', salarioPactadoEneSep: 390, salarioAjustadoOctDic: 408.80, fechaIngreso: '2024-03-01', estado: 'Activo' },
  { id: 'EMP-13', nombre: 'Miguel Ángel Cruz', puesto: 'Seguridad y limpieza (bajo mínimo Jun–Sep)', area: 'Servicios', salarioPactadoEneSep: 400, salarioAjustadoOctDic: 408.80, fechaIngreso: '2023-04-15', estado: 'Activo' }
];

export const CATALOGO_SKUS_CLAVE: SkuCatalogo[] = [
  {
    sku: 'SKU-0166', codigoBarras: '741000100166', nombre: 'Tortillas empacadas Maíz Fino bolsa 20', marca: 'Maíz Fino',
    categoria: 'Panadería y galletas', proveedorId: 'S08', precioVenta: 1.26, costoUnitario: 0.95,
    esPerecedero: true, diasVidaUtil: 5, stockActual: 18, minimoActual: 80, maximoActual: 220, minimoDinamicoSugerido: 35,
    ubicacionSala: 'G07', nivelSala: 'N2', frentes: 1, ubicacionBodega: 'B2', nivelBodega: 'N3',
    rotacionABC: 'A', unidadesVendidasTrimestre: 2450, ventaNoRealizadaAnual: 3583, diasAgotadoGondola: 179,
    mermaAnualCosto: 6294, mermaAnualUnidades: 6625,
    lotes: [
      { loteId: 'LOT-MF-251202', cantidad: 6, fechaIngreso: '2025-12-02', fechaVencimiento: '2025-12-07', ubicacion: 'G07-N2' },
      { loteId: 'LOT-MF-251206', cantidad: 12, fechaIngreso: '2025-12-06', fechaVencimiento: '2025-12-11', ubicacion: 'B2-N3' }
    ]
  },
  {
    sku: 'SKU-0163', codigoBarras: '741000100163', nombre: 'Pan de caja Pan Real blanco 600 g', marca: 'Pan Real',
    categoria: 'Panadería y galletas', proveedorId: 'S08', precioVenta: 1.78, costoUnitario: 1.35,
    esPerecedero: true, diasVidaUtil: 7, stockActual: 14, minimoActual: 60, maximoActual: 160, minimoDinamicoSugerido: 25,
    ubicacionSala: 'G07', nivelSala: 'N3', frentes: 2, ubicacionBodega: 'B3', nivelBodega: 'N2',
    rotacionABC: 'A', unidadesVendidasTrimestre: 1890, ventaNoRealizadaAnual: 2308, diasAgotadoGondola: 91,
    mermaAnualCosto: 5989, mermaAnualUnidades: 4436,
    lotes: [
      { loteId: 'LOT-PR-251204', cantidad: 5, fechaIngreso: '2025-12-04', fechaVencimiento: '2025-12-10', ubicacion: 'G07-N3' },
      { loteId: 'LOT-PR-251207', cantidad: 9, fechaIngreso: '2025-12-07', fechaVencimiento: '2025-12-14', ubicacion: 'B3-N2' }
    ]
  },
  {
    sku: 'SKU-0165', codigoBarras: '741000100165', nombre: 'Pan dulce empacado Pan Real bolsa 6', marca: 'Pan Real',
    categoria: 'Panadería y galletas', proveedorId: 'S08', precioVenta: 1.46, costoUnitario: 1.10,
    esPerecedero: true, diasVidaUtil: 6, stockActual: 22, minimoActual: 55, maximoActual: 140, minimoDinamicoSugerido: 24,
    ubicacionSala: 'P1', nivelSala: 'N3', frentes: 1, ubicacionBodega: 'B5', nivelBodega: 'N2',
    rotacionABC: 'A', unidadesVendidasTrimestre: 1640, ventaNoRealizadaAnual: 2062, diasAgotadoGondola: 123,
    mermaAnualCosto: 3292, mermaAnualUnidades: 2993,
    lotes: [
      { loteId: 'LOT-PD-251205', cantidad: 10, fechaIngreso: '2025-12-05', fechaVencimiento: '2025-12-11', ubicacion: 'P1-N3' },
      { loteId: 'LOT-PD-251208', cantidad: 12, fechaIngreso: '2025-12-08', fechaVencimiento: '2025-12-14', ubicacion: 'B5-N2' }
    ]
  },
  {
    sku: 'SKU-0164', codigoBarras: '741000100164', nombre: 'Pan de caja Pan Real integral 600 g', marca: 'Pan Real',
    categoria: 'Panadería y galletas', proveedorId: 'S08', precioVenta: 2.15, costoUnitario: 1.65,
    esPerecedero: true, diasVidaUtil: 7, stockActual: 9, minimoActual: 30, maximoActual: 80, minimoDinamicoSugerido: 14,
    ubicacionSala: 'G07', nivelSala: 'N3', frentes: 1, ubicacionBodega: 'B3', nivelBodega: 'N2',
    rotacionABC: 'B', unidadesVendidasTrimestre: 720, ventaNoRealizadaAnual: 480, diasAgotadoGondola: 42,
    mermaAnualCosto: 2435, mermaAnualUnidades: 1476,
    lotes: [
      { loteId: 'LOT-PI-251206', cantidad: 9, fechaIngreso: '2025-12-06', fechaVencimiento: '2025-12-13', ubicacion: 'G07-N3' }
    ]
  },
  {
    sku: 'SKU-0167', codigoBarras: '741000100167', nombre: 'Pan para hamburguesa Pan Real bolsa 8', marca: 'Pan Real',
    categoria: 'Panadería y galletas', proveedorId: 'S08', precioVenta: 1.50, costoUnitario: 1.10,
    esPerecedero: true, diasVidaUtil: 7, stockActual: 11, minimoActual: 35, maximoActual: 90, minimoDinamicoSugerido: 15,
    ubicacionSala: 'P1', nivelSala: 'N4', frentes: 1, ubicacionBodega: 'B1', nivelBodega: 'N3',
    rotacionABC: 'B', unidadesVendidasTrimestre: 680, ventaNoRealizadaAnual: 310, diasAgotadoGondola: 34,
    mermaAnualCosto: 1954, mermaAnualUnidades: 1776,
    lotes: [
      { loteId: 'LOT-PH-251205', cantidad: 11, fechaIngreso: '2025-12-05', fechaVencimiento: '2025-12-12', ubicacion: 'P1-N4' }
    ]
  },
  {
    sku: 'SKU-0135', codigoBarras: '741000100135', nombre: 'Cerveza retornable Cumbre Lager caja 24', marca: 'Cumbre Lager',
    categoria: 'Bebidas', proveedorId: 'S04', precioVenta: 24.83, costoUnitario: 17.10,
    esPerecedero: true, diasVidaUtil: 180, stockActual: 4, minimoActual: 4, maximoActual: 12, minimoDinamicoSugerido: 14,
    ubicacionSala: 'G01', nivelSala: 'N3', frentes: 1, ubicacionBodega: 'T1', nivelBodega: 'N1',
    rotacionABC: 'A', unidadesVendidasTrimestre: 1961, ventaNoRealizadaAnual: 2955, diasAgotadoGondola: 67,
    mermaAnualCosto: 82, mermaAnualUnidades: 5,
    lotes: [
      { loteId: 'LOT-CL-251110', cantidad: 4, fechaIngreso: '2025-11-10', fechaVencimiento: '2026-05-09', ubicacion: 'T1-N1' }
    ]
  },
  {
    sku: 'SKU-0131', codigoBarras: '741000100131', nombre: 'Cerveza en lata Cumbre Lager six pack', marca: 'Cumbre Lager',
    categoria: 'Bebidas', proveedorId: 'S04', precioVenta: 6.30, costoUnitario: 4.35,
    esPerecedero: true, diasVidaUtil: 240, stockActual: 16, minimoActual: 12, maximoActual: 36, minimoDinamicoSugerido: 32,
    ubicacionSala: 'G01', nivelSala: 'N3', frentes: 1, ubicacionBodega: 'B3', nivelBodega: 'N1',
    rotacionABC: 'A', unidadesVendidasTrimestre: 1240, ventaNoRealizadaAnual: 1891, diasAgotadoGondola: 98,
    mermaAnualCosto: 45, mermaAnualUnidades: 10,
    lotes: [
      { loteId: 'LOT-CS-251120', cantidad: 16, fechaIngreso: '2025-11-20', fechaVencimiento: '2026-07-18', ubicacion: 'G01-N3' }
    ]
  },
  {
    sku: 'SKU-0103', codigoBarras: '741000100103', nombre: 'Huevos Granja Sol docena', marca: 'Granja Sol',
    categoria: 'Lácteos y huevos', proveedorId: 'S03', precioVenta: 3.20, costoUnitario: 2.75,
    esPerecedero: true, diasVidaUtil: 18, stockActual: 24, minimoActual: 25, maximoActual: 60, minimoDinamicoSugerido: 48,
    ubicacionSala: 'R2', nivelSala: 'N4', frentes: 2, ubicacionBodega: 'F1', nivelBodega: 'N2',
    rotacionABC: 'A', unidadesVendidasTrimestre: 2114, ventaNoRealizadaAnual: 2038, diasAgotadoGondola: 62,
    mermaAnualCosto: 231, mermaAnualUnidades: 84,
    lotes: [
      { loteId: 'LOT-GS-251129', cantidad: 10, fechaIngreso: '2025-11-29', fechaVencimiento: '2025-12-17', ubicacion: 'R2-N4' },
      { loteId: 'LOT-GS-251205', cantidad: 14, fechaIngreso: '2025-12-05', fechaVencimiento: '2025-12-23', ubicacion: 'F1-N2' }
    ]
  },
  {
    sku: 'SKU-0105', codigoBarras: '741000100105', nombre: 'Huevos Granja Sol cartón 30', marca: 'Granja Sol',
    categoria: 'Lácteos y huevos', proveedorId: 'S03', precioVenta: 7.80, costoUnitario: 6.70,
    esPerecedero: true, diasVidaUtil: 18, stockActual: 8, minimoActual: 10, maximoActual: 25, minimoDinamicoSugerido: 20,
    ubicacionSala: 'R2', nivelSala: 'N4', frentes: 1, ubicacionBodega: 'F1', nivelBodega: 'N1',
    rotacionABC: 'A', unidadesVendidasTrimestre: 563, ventaNoRealizadaAnual: 1575, diasAgotadoGondola: 60,
    mermaAnualCosto: 181, mermaAnualUnidades: 27,
    lotes: [
      { loteId: 'LOT-GC-251201', cantidad: 8, fechaIngreso: '2025-12-01', fechaVencimiento: '2025-12-19', ubicacion: 'R2-N4' }
    ]
  },
  {
    sku: 'SKU-0082', codigoBarras: '741000100082', nombre: 'Leche entera Fresquita 1 L', marca: 'Fresquita',
    categoria: 'Lácteos y huevos', proveedorId: 'S03', precioVenta: 1.35, costoUnitario: 0.95,
    esPerecedero: true, diasVidaUtil: 12, stockActual: 42, minimoActual: 30, maximoActual: 90, minimoDinamicoSugerido: 55,
    ubicacionSala: 'R2', nivelSala: 'N4', frentes: 2, ubicacionBodega: 'F1', nivelBodega: 'N2',
    rotacionABC: 'A', unidadesVendidasTrimestre: 2330, ventaNoRealizadaAnual: 890, diasAgotadoGondola: 38,
    mermaAnualCosto: 305, mermaAnualUnidades: 321,
    lotes: [
      { loteId: 'LOT-LF-251201', cantidad: 18, fechaIngreso: '2025-12-01', fechaVencimiento: '2025-12-13', ubicacion: 'R2-N4' },
      { loteId: 'LOT-LF-251206', cantidad: 24, fechaIngreso: '2025-12-06', fechaVencimiento: '2025-12-18', ubicacion: 'F1-N2' }
    ]
  },
  {
    sku: 'SKU-0140', codigoBarras: '741000100140', nombre: 'Papas fritas Crujitos 90 g', marca: 'Crujitos',
    categoria: 'Snacks y dulces', proveedorId: 'S05', precioVenta: 0.83, costoUnitario: 0.53,
    esPerecedero: true, diasVidaUtil: 90, stockActual: 35, minimoActual: 24, maximoActual: 70, minimoDinamicoSugerido: 65,
    ubicacionSala: 'Z1', nivelSala: 'N3', frentes: 1, ubicacionBodega: 'B3', nivelBodega: 'N3',
    rotacionABC: 'A', unidadesVendidasTrimestre: 1992, ventaNoRealizadaAnual: 1633, diasAgotadoGondola: 196,
    mermaAnualCosto: 120, mermaAnualUnidades: 226,
    lotes: [
      { loteId: 'LOT-CJ-251015', cantidad: 35, fechaIngreso: '2025-10-15', fechaVencimiento: '2026-01-13', ubicacion: 'Z1-N3' }
    ]
  },
  {
    sku: 'SKU-0156', codigoBarras: '741000100156', nombre: 'Chicles Mentix paquete 5', marca: 'Mentix',
    categoria: 'Snacks y dulces', proveedorId: 'S05', precioVenta: 0.31, costoUnitario: 0.19,
    esPerecedero: true, diasVidaUtil: 365, stockActual: 60, minimoActual: 30, maximoActual: 100, minimoDinamicoSugerido: 110,
    ubicacionSala: 'Z2', nivelSala: 'N3', frentes: 1, ubicacionBodega: 'B3', nivelBodega: 'N1',
    rotacionABC: 'A', unidadesVendidasTrimestre: 4374, ventaNoRealizadaAnual: 1361, diasAgotadoGondola: 219,
    mermaAnualCosto: 18, mermaAnualUnidades: 95,
    lotes: [
      { loteId: 'LOT-MX-250901', cantidad: 60, fechaIngreso: '2025-09-01', fechaVencimiento: '2026-09-01', ubicacion: 'Z2-N3' }
    ]
  },
  {
    sku: 'SKU-0049', codigoBarras: '741000100049', nombre: 'Aceite vegetal Sol Naciente 3 L', marca: 'Sol Naciente',
    categoria: 'Aceites, enlatados y salsas', proveedorId: 'S02', precioVenta: 7.52, costoUnitario: 6.18,
    esPerecedero: false, diasVidaUtil: 365, stockActual: 11, minimoActual: 6, maximoActual: 18, minimoDinamicoSugerido: 16,
    ubicacionSala: 'G06', nivelSala: 'N4', frentes: 1, ubicacionBodega: 'B5', nivelBodega: 'N1',
    rotacionABC: 'B', unidadesVendidasTrimestre: 247, ventaNoRealizadaAnual: 1121, diasAgotadoGondola: 78,
    mermaAnualCosto: 37, mermaAnualUnidades: 6,
    lotes: [
      { loteId: 'LOT-AC-251010', cantidad: 11, fechaIngreso: '2025-10-10', fechaVencimiento: '2026-10-10', ubicacion: 'G06-N4' }
    ]
  },
  {
    sku: 'SKU-0162', codigoBarras: '741000100162', nombre: 'Turrón importado Casa Real barra 150 g', marca: 'Casa Real',
    categoria: 'Snacks y dulces', proveedorId: 'S02', precioVenta: 4.10, costoUnitario: 2.81,
    esPerecedero: true, diasVidaUtil: 180, stockActual: 28, minimoActual: 20, maximoActual: 60, minimoDinamicoSugerido: 5,
    ubicacionSala: 'E2', nivelSala: 'N3', frentes: 2, ubicacionBodega: 'B3', nivelBodega: 'N4',
    rotacionABC: 'D', unidadesVendidasTrimestre: 11, ventaNoRealizadaAnual: 0, diasAgotadoGondola: 0,
    mermaAnualCosto: 553, mermaAnualUnidades: 197,
    lotes: [
      { loteId: 'LOT-TR-250615', cantidad: 28, fechaIngreso: '2025-06-15', fechaVencimiento: '2025-12-12', ubicacion: 'B3-N4' }
    ]
  },
  {
    sku: 'SKU-0210', codigoBarras: '741000100210', nombre: 'Frijol rojo Campo Real 1 lb', marca: 'Campo Real',
    categoria: 'Granos y básicos', proveedorId: 'S01', precioVenta: 1.45, costoUnitario: 1.24,
    esPerecedero: false, diasVidaUtil: 365, stockActual: 95, minimoActual: 60, maximoActual: 180, minimoDinamicoSugerido: 75,
    ubicacionSala: 'G04', nivelSala: 'N4', frentes: 2, ubicacionBodega: 'B5', nivelBodega: 'N2',
    rotacionABC: 'A', unidadesVendidasTrimestre: 1822, ventaNoRealizadaAnual: 420, diasAgotadoGondola: 14,
    mermaAnualCosto: 44, mermaAnualUnidades: 35,
    lotes: [
      { loteId: 'LOT-FR-251101', cantidad: 95, fechaIngreso: '2025-11-01', fechaVencimiento: '2026-11-01', ubicacion: 'G04-N4' }
    ]
  },
  {
    sku: 'SKU-0244', codigoBarras: '741000100244', nombre: 'Alcaparras importadas Casa Nova 120 g', marca: 'Casa Nova',
    categoria: 'Aceites, enlatados y salsas', proveedorId: 'S02', precioVenta: 3.40, costoUnitario: 2.65,
    esPerecedero: true, diasVidaUtil: 365, stockActual: 46, minimoActual: 24, maximoActual: 60, minimoDinamicoSugerido: 4,
    ubicacionSala: 'G08', nivelSala: 'N3', frentes: 1, ubicacionBodega: 'B3', nivelBodega: 'N2',
    rotacionABC: 'D', unidadesVendidasTrimestre: 6, ventaNoRealizadaAnual: 0, diasAgotadoGondola: 0,
    mermaAnualCosto: 95, mermaAnualUnidades: 36,
    lotes: [
      { loteId: 'LOT-AL-250401', cantidad: 46, fechaIngreso: '2025-04-01', fechaVencimiento: '2026-04-01', ubicacion: 'B3-N2' }
    ]
  }
];

export const MUEBLES_TRIMESTRALES: MuebleTrimestre[] = [
  // T1 (Ene-Mar)
  { codigo: 'G01', zona: 'Gondola', trimestre: 1, categoria: 'Aceites, enlatados y salsas', ventasPorMetro: 12500, quiebrePorMetro: 500, skusCount: 18, skusSinMovimiento: 0, unidadesRepuestas: 12400, mermaCosto: 180 },
  { codigo: 'G07', zona: 'Gondola', trimestre: 1, categoria: 'Panadería y galletas', ventasPorMetro: 6100, quiebrePorMetro: 100, skusCount: 14, skusSinMovimiento: 0, unidadesRepuestas: 18200, mermaCosto: 2940 },
  { codigo: 'Z1', zona: 'Caja', trimestre: 1, categoria: 'Papelería y varios', ventasPorMetro: 2000, quiebrePorMetro: 200, skusCount: 5, skusSinMovimiento: 0, unidadesRepuestas: 4211, mermaCosto: 12 },
  { codigo: 'R1', zona: 'RefrigeradorSala', trimestre: 1, categoria: 'Lácteos y huevos', ventasPorMetro: 9000, quiebrePorMetro: 400, skusCount: 16, skusSinMovimiento: 0, unidadesRepuestas: 14800, mermaCosto: 1250 },
  { codigo: 'R2', zona: 'RefrigeradorSala', trimestre: 1, categoria: 'Lácteos y huevos', ventasPorMetro: 18600, quiebrePorMetro: 1000, skusCount: 18, skusSinMovimiento: 0, unidadesRepuestas: 17500, mermaCosto: 980 },
  { codigo: 'B2', zona: 'BodegaEstante', trimestre: 1, categoria: 'Bebidas / Panadería', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 20, skusSinMovimiento: 0, unidadesRepuestas: 12245, mermaCosto: 1432 },
  { codigo: 'B3', zona: 'BodegaEstante', trimestre: 1, categoria: 'Mixto (11 sin mov.)', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 56, skusSinMovimiento: 11, unidadesRepuestas: 33665, mermaCosto: 12 },
  { codigo: 'B6', zona: 'BodegaEstante', trimestre: 1, categoria: 'Panadería / Aseo', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 42, skusSinMovimiento: 0, unidadesRepuestas: 26886, mermaCosto: 1494 },

  // T2 (Abr-Jun)
  { codigo: 'G01', zona: 'Gondola', trimestre: 2, categoria: 'Granos y básicos', ventasPorMetro: 13100, quiebrePorMetro: 800, skusCount: 18, skusSinMovimiento: 0, unidadesRepuestas: 14200, mermaCosto: 140 },
  { codigo: 'G07', zona: 'Gondola', trimestre: 2, categoria: 'Snacks y dulces', ventasPorMetro: 6400, quiebrePorMetro: 100, skusCount: 16, skusSinMovimiento: 0, unidadesRepuestas: 11400, mermaCosto: 310 },
  { codigo: 'Z1', zona: 'Caja', trimestre: 2, categoria: 'Papelería y varios', ventasPorMetro: 1900, quiebrePorMetro: 200, skusCount: 5, skusSinMovimiento: 0, unidadesRepuestas: 3980, mermaCosto: 8 },
  { codigo: 'R1', zona: 'RefrigeradorSala', trimestre: 2, categoria: 'Lácteos y huevos', ventasPorMetro: 9300, quiebrePorMetro: 800, skusCount: 16, skusSinMovimiento: 0, unidadesRepuestas: 15200, mermaCosto: 1180 },
  { codigo: 'B3', zona: 'BodegaEstante', trimestre: 2, categoria: 'Mixto (3 sin mov.)', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 56, skusSinMovimiento: 3, unidadesRepuestas: 56903, mermaCosto: 1325 },
  { codigo: 'B5', zona: 'BodegaEstante', trimestre: 2, categoria: 'Panadería (8 sin mov.)', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 56, skusSinMovimiento: 8, unidadesRepuestas: 33015, mermaCosto: 1472 },

  // T3 (Jul-Sep)
  { codigo: 'G01', zona: 'Gondola', trimestre: 3, categoria: 'Bebidas', ventasPorMetro: 20900, quiebrePorMetro: 1200, skusCount: 20, skusSinMovimiento: 0, unidadesRepuestas: 21500, mermaCosto: 210 },
  { codigo: 'G04', zona: 'Gondola', trimestre: 3, categoria: 'Granos y básicos', ventasPorMetro: 28000, quiebrePorMetro: 400, skusCount: 22, skusSinMovimiento: 0, unidadesRepuestas: 24300, mermaCosto: 95 },
  { codigo: 'G07', zona: 'Gondola', trimestre: 3, categoria: 'Panadería y galletas', ventasPorMetro: 15000, quiebrePorMetro: 2700, skusCount: 16, skusSinMovimiento: 0, unidadesRepuestas: 19800, mermaCosto: 2810 },
  { codigo: 'Z1', zona: 'Caja', trimestre: 3, categoria: 'Snacks y dulces', ventasPorMetro: 9100, quiebrePorMetro: 1200, skusCount: 5, skusSinMovimiento: 0, unidadesRepuestas: 15514, mermaCosto: 185 },
  { codigo: 'R1', zona: 'RefrigeradorSala', trimestre: 3, categoria: 'Lácteos y huevos', ventasPorMetro: 21000, quiebrePorMetro: 1600, skusCount: 18, skusSinMovimiento: 0, unidadesRepuestas: 19200, mermaCosto: 1420 },
  { codigo: 'B3', zona: 'BodegaEstante', trimestre: 3, categoria: 'Mixto (8 sin mov.)', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 56, skusSinMovimiento: 8, unidadesRepuestas: 69489, mermaCosto: 3322 },
  { codigo: 'B2', zona: 'BodegaEstante', trimestre: 3, categoria: 'Sin asignar', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 0, skusSinMovimiento: 0, unidadesRepuestas: 0, mermaCosto: 0 },
  { codigo: 'F3', zona: 'BodegaFrio', trimestre: 3, categoria: 'Lácteos y bebidas frías', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 6, skusSinMovimiento: 0, unidadesRepuestas: 3404, mermaCosto: 9 },

  // T4 (Oct-Dic)
  { codigo: 'G01', zona: 'Gondola', trimestre: 4, categoria: 'Bebidas', ventasPorMetro: 35800, quiebrePorMetro: 6300, skusCount: 22, skusSinMovimiento: 0, unidadesRepuestas: 29400, mermaCosto: 260 },
  { codigo: 'G04', zona: 'Gondola', trimestre: 4, categoria: 'Granos y básicos', ventasPorMetro: 30300, quiebrePorMetro: 1000, skusCount: 22, skusSinMovimiento: 0, unidadesRepuestas: 26100, mermaCosto: 110 },
  { codigo: 'G07', zona: 'Gondola', trimestre: 4, categoria: 'Panadería y galletas', ventasPorMetro: 17300, quiebrePorMetro: 2800, skusCount: 16, skusSinMovimiento: 0, unidadesRepuestas: 22300, mermaCosto: 2680 },
  { codigo: 'Z1', zona: 'Caja', trimestre: 4, categoria: 'Snacks y dulces', ventasPorMetro: 10200, quiebrePorMetro: 2100, skusCount: 5, skusSinMovimiento: 0, unidadesRepuestas: 18400, mermaCosto: 210 },
  { codigo: 'R1', zona: 'RefrigeradorSala', trimestre: 4, categoria: 'Lácteos y huevos', ventasPorMetro: 23000, quiebrePorMetro: 2500, skusCount: 18, skusSinMovimiento: 0, unidadesRepuestas: 21800, mermaCosto: 1390 },
  { codigo: 'B3', zona: 'BodegaEstante', trimestre: 4, categoria: 'Mixto', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 42, skusSinMovimiento: 0, unidadesRepuestas: 47928, mermaCosto: 2595 },
  { codigo: 'B6', zona: 'BodegaEstante', trimestre: 4, categoria: 'Mixto (8 sin mov.)', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 36, skusSinMovimiento: 8, unidadesRepuestas: 10562, mermaCosto: 0 },
  { codigo: 'T1', zona: 'BodegaTarima', trimestre: 4, categoria: 'Cajas pesadas / Bebidas', ventasPorMetro: 0, quiebrePorMetro: 0, skusCount: 12, skusSinMovimiento: 0, unidadesRepuestas: 26505, mermaCosto: 0 }
];

export const ORDENES_3WAY_EJEMPLO = [
  {
    ocId: 'OC-2025-1108',
    fecha: '2025-12-03',
    proveedorId: 'S08',
    proveedorNombre: 'Panificadora Pan Real',
    facturaId: 'FAC-PR-8841',
    sku: 'SKU-0166',
    producto: 'Tortillas empacadas Maíz Fino bolsa 20',
    cantOrdenada: 120,
    cantRecibidaFisica: 108,
    cantFacturada: 120,
    costoUnitarioOC: 0.95,
    costoUnitarioFactura: 0.95,
    diasCredito: 7,
    descuentoProntoPago: 'N/A',
    estadoMatch: 'Diferencia física (-12 u)',
    nota: 'Bodeguero anotó -12 u en papel, sistema viejo habría ingresado 120 u generando $11.40 de merma fantasma.'
  },
  {
    ocId: 'OC-2025-1114',
    fecha: '2025-12-04',
    proveedorId: 'S02',
    proveedorNombre: 'Alimentos Casa Nova',
    facturaId: 'FAC-CN-4412',
    sku: 'SKU-0049',
    producto: 'Aceite vegetal Sol Naciente 3 L',
    cantOrdenada: 24,
    cantRecibidaFisica: 24,
    cantFacturada: 24,
    costoUnitarioOC: 6.18,
    costoUnitarioFactura: 6.45,
    diasCredito: 30,
    descuentoProntoPago: '2% si paga ≤ 2025-12-14',
    estadoMatch: 'Variación de costo (+4.4%)',
    nota: 'Factura subió de $6.18 a $6.45 sin OC aprobada; además vence pronto pago 2% en 6 días.'
  },
  {
    ocId: 'OC-2025-1120',
    fecha: '2025-12-05',
    proveedorId: 'S06',
    proveedorNombre: 'Aseo y Hogar Blanca',
    facturaId: 'FAC-AB-9903',
    sku: 'SKU-0185',
    producto: 'Detergente en polvo Blanca 2 kg',
    cantOrdenada: 40,
    cantRecibidaFisica: 40,
    cantFacturada: 40,
    costoUnitarioOC: 3.10,
    costoUnitarioFactura: 3.10,
    diasCredito: 30,
    descuentoProntoPago: 'Vence 2026-01-04 (evitar mora)',
    estadoMatch: '3-Way Match OK',
    nota: 'Coincide OC = Recepción = Factura. Programada en calendario de pagos para evitar recargo.'
  }
];

export const SCHEMA_ADAPTACION_TABLAS = [
  {
    hoja: 'Productos (Catálogo ampliado)',
    estado: 'Ampliada',
    claves: 'PK: sku / codigo_barras | FK: proveedor_id',
    columnasNuevas: 'ubicacion_sala (G01..R5), nivel_sala (N1..N5), frentes, ubicacion_bodega (B1..F3), nivel_bodega, trimestre_vigente, costo_unitario, es_perecedero, min_dinamico, max_dinamico, rotacion_abc',
    reglasLimpieza: 'Normalizar decimales sin símbolo $, convertir texto vacío en "Sin asignar", recalcular min/max con promedio móvil 30 días.'
  },
  {
    hoja: 'Lotes_FEFO (Nueva)',
    estado: 'Nueva',
    claves: 'PK: lote_id | FK: sku',
    columnasNuevas: 'sku, lote, fecha_ingreso, fecha_vencimiento, cantidad_disponible, ubicacion, estado_lote (Vigente/Próx/Vencido)',
    reglasLimpieza: 'Validar fecha ISO YYYY-MM-DD obligatoria para Panadería y Lácteos; bloquear venta automática de lotes vencidos sin PIN.'
  },
  {
    hoja: 'Ubicaciones_Trimestre (Nueva)',
    estado: 'Nueva',
    claves: 'PK: id_asignacion (trimestre + mueble + nivel + sku)',
    columnasNuevas: 'anio, trimestre (T1..T4), mueble, lado, nivel, categoria, sku, frentes, fecha_cambio',
    reglasLimpieza: 'Preservar historial por trimestre para no romper trazabilidad al reacomodar categorías.'
  },
  {
    hoja: 'Mermas_y_Conteos (Nueva)',
    estado: 'Nueva',
    claves: 'PK: id_merma | FK: sku, lote_id, usuario_id',
    columnasNuevas: 'fecha, sku, lote_id, motivo (Vencimiento | Rotura_Dano | Humedad_Plaga | Ajuste_Conteo), cantidad, costo_sin_iva, costo_con_iva, ubicacion, conteo_teorico, conteo_fisico',
    reglasLimpieza: 'Separar explícitamente "Ajuste por conteo físico" de "Vencimiento" y exigir conteo ciego en cierres trimestrales.'
  },
  {
    hoja: 'Cierres_Caja (Ampliada de Ventas)',
    estado: 'Nueva / Ampliada',
    claves: 'PK: id_turno | FK: cajero_id, supervisor_id',
    columnasNuevas: 'fecha, turno (M/T), caja (1..3), fondo_fijo ($150), conteo_ciego_efectivo, retiros_caja_fuerte, gastos_menores, efectivo_esperado, diferencia, anulaciones_cant, anulaciones_monto, pin_supervisor',
    reglasLimpieza: 'Ocultar efectivo_esperado hasta confirmar conteo_ciego; exigir motivo y PIN en retiros y anulaciones.'
  },
  {
    hoja: 'Conciliacion_Tarjetas (Nueva)',
    estado: 'Nueva',
    claves: 'PK: id_lote_pos | FK: id_turno',
    columnasNuevas: 'fecha_lote, monto_pos, fecha_deposito_esperada (T+2), deposito_banco, tasa_comision_pct, comision_iva, contracargo_monto, estado (Conciliado | Sin_Deposito | Tasa_Alterada | Contracargo)',
    reglasLimpieza: 'Alertar automáticamente si tasa_comision_pct > 2.83% o si pasan > 2 días hábiles sin depósito.'
  },
  {
    hoja: 'Compras_3Way (Nueva)',
    estado: 'Nueva',
    claves: 'PK: oc_id | FK: proveedor_id, factura_id',
    columnasNuevas: 'oc_id, sku, cant_ordenada, cant_recibida_fisica, cant_facturada, costo_oc, costo_factura, fecha_vencimiento_pago, fecha_pronto_pago, descuento_pct, recargo_mora, estado_match',
    reglasLimpieza: 'Prohibir ingresar inventario por cantidad de factura; ingresar únicamente cant_recibida_fisica y generar nota de reclamo automática.'
  },
  {
    hoja: 'Fiado_CxC (Nueva)',
    estado: 'Nueva',
    claves: 'PK: id_mov_cxc | FK: cliente_id, id_venta',
    columnasNuevas: 'cliente_id, limite_credito, fecha_cargo, fecha_vencimiento_15d, saldo_pendiente, bucket_antiguedad (0-30 | 31-60 | 61-90 | +90), bloqueado_pos',
    reglasLimpieza: 'Bloquear nuevas ventas a fiado en POS si saldo_pendiente > limite_credito o existe saldo > 30 días.'
  },
  {
    hoja: 'Planilla_Empleados (Ampliada de Usuarios)',
    estado: 'Ampliada',
    claves: 'PK: empleado_id | FK: usuario_pos',
    columnasNuevas: 'nombre, puesto, area, fecha_ingreso, salario_mensual, salario_minimo_legal, horas_extra, isss_afp, aguinaldo_calc, estado_laboral, fecha_salida, liquidacion_calculada, acta_despido_url',
    reglasLimpieza: 'Validar salario_mensual >= salario_minimo_legal en cada cambio de decreto (junio 2025: $408.80) y bloquear baja sin liquidación calculada.'
  }
];

export const GOOGLE_APPS_SCRIPT_CODE = `// Code.gs actualizado para Súper La Ceiba (Google Sheets + Web App)
const SS = SpreadsheetApp.getActiveSpreadsheet();

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'syncAll';
  if (action === 'syncAll') {
    return jsonResponse({
      ok: true,
      productos: sheetToObjects('Productos'),
      usuarios: sheetToObjects('Usuarios'),
      ventas: sheetToObjects('Ventas'),
      movimientos: sheetToObjects('Movimientos'),
      mermas: sheetToObjects('Mermas_y_Conteos'),
      cierres: sheetToObjects('Cierres_Caja'),
      tarjetas: sheetToObjects('Conciliacion_Tarjetas'),
      cxc: sheetToObjects('Fiado_CxC')
    });
  }
  return jsonResponse({ ok: false, error: 'Acción GET no soportada' });
}

function doPost(e) {
  const payload = JSON.parse(e.postData.contents);
  const action = payload.action;

  if (action === 'guardarProducto') {
    upsertRow('Productos', 'codigo', payload.producto);
    return jsonResponse({ ok: true });
  }
  if (action === 'registrarVenta') {
    appendObject('Ventas', payload.venta);
    return jsonResponse({ ok: true });
  }
  if (action === 'registrarMovimiento') {
    appendObject('Movimientos', payload.movimiento);
    return jsonResponse({ ok: true });
  }
  if (action === 'registrarMerma') {
    appendObject('Mermas_y_Conteos', payload.merma);
    return jsonResponse({ ok: true });
  }
  if (action === 'registrarCierreCaja') {
    appendObject('Cierres_Caja', payload.cierre);
    return jsonResponse({ ok: true });
  }
  if (action === 'registrarRecepcion3Way') {
    appendObject('Compras_3Way', payload.recepcion);
    return jsonResponse({ ok: true });
  }
  return jsonResponse({ ok: false, error: 'Acción POST no soportada' });
}

function sheetToObjects(name) {
  const sh = SS.getSheetByName(name);
  if (!sh) return [];
  const data = sh.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0];
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => obj[h] = row[i]);
    return obj;
  });
}

function appendObject(name, obj) {
  let sh = SS.getSheetByName(name);
  if (!sh) {
    sh = SS.insertSheet(name);
    sh.appendRow(Object.keys(obj));
  }
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  sh.appendRow(headers.map(h => obj[h] !== undefined ? obj[h] : ''));
}

function upsertRow(name, keyField, obj) {
  const sh = SS.getSheetByName(name);
  if (!sh) return appendObject(name, obj);
  const data = sh.getDataRange().getValues();
  const headers = data[0];
  const keyIdx = headers.indexOf(keyField);
  for (let r = 1; r < data.length; r++) {
    if (String(data[r][keyIdx]) === String(obj[keyField])) {
      sh.getRange(r + 1, 1, 1, headers.length).setValues([headers.map(h => obj[h] !== undefined ? obj[h] : data[r][headers.indexOf(h)])]);
      return;
    }
  }
  appendObject(name, obj);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
`;
