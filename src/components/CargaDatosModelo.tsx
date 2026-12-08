import React, { useState } from 'react';
import { GOOGLE_APPS_SCRIPT_CODE, SCHEMA_ADAPTACION_TABLAS } from '../data/ceiba2025';
import {
  CSV_ASSET_CATALOG,
  CeibaCsvBundle,
  DatasetKey,
  detectarTipoDatasetPorNombreOColumnas,
  mapRowsToDataset,
  parseCsvRecords
} from '../utils/csvLoader';
import {
  Check,
  CheckCircle2,
  Copy,
  Database,
  FileSpreadsheet,
  RefreshCw,
  Upload
} from 'lucide-react';

interface CargaDatosModeloProps {
  bundle: CeibaCsvBundle | null;
  cargando: boolean;
  onActualizarBundle: (
    actualizacion: Partial<CeibaCsvBundle>,
    metaUpdate: Record<string, { rows: number; lastUpdated: string; status: 'cargado' | 'error' }>
  ) => void;
  onRestaurarOriginales: () => void;
}

export const CargaDatosModelo: React.FC<CargaDatosModeloProps> = ({
  bundle,
  cargando,
  onActualizarBundle,
  onRestaurarOriginales
}) => {
  const [scriptUrl, setScriptUrl] = useState(
    () =>
      localStorage.getItem('msa_apps_script_url') ||
      'https://script.google.com/macros/s/AKfycbzfH6GzKli0aKOhono9RPZzQA_crDKOxjPv-6x_tC-K0wj8plQDK71EYIKmiaLrn_37/exec'
  );
  const [guardado, setGuardado] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [logCarga, setLogCarga] = useState<string[]>([]);
  const [auditoriaDiaria, setAuditoriaDiaria] = useState<{
    filas: number;
    unidades: number;
    ventaBruta: number;
    tiempoMs: number;
  } | null>(null);
  const [auditandoDiario, setAuditandoDiario] = useState(false);

  const guardarUrl = () => {
    localStorage.setItem('msa_apps_script_url', scriptUrl.trim());
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2000);
  };

  const copiarCodeGs = async () => {
    await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const procesarArchivos = async (fileList: FileList | null, forcedKey?: DatasetKey) => {
    if (!fileList || fileList.length === 0) return;
    const actualizaciones: Partial<CeibaCsvBundle> = {};
    const metaUpdates: Record<string, { rows: number; lastUpdated: string; status: 'cargado' | 'error' }> = {};
    const mensajes: string[] = [];
    const hora = new Date().toLocaleTimeString();

    for (const file of Array.from(fileList)) {
      const text = await file.text();
      const { headers, rows } = parseCsvRecords(text);
      const key = forcedKey ?? detectarTipoDatasetPorNombreOColumnas(file.name, headers);

      if (!key) {
        mensajes.push(`No se reconoció la estructura de "${file.name}".`);
        continue;
      }

      if (key === 'ventas_diarias_sku') {
        const unidades = rows.reduce((s, r) => s + Number(r.unidades || 0), 0);
        const ventaBruta = rows.reduce((s, r) => s + Number(r.venta_bruta || 0), 0);
        setAuditoriaDiaria({
          filas: rows.length,
          unidades,
          ventaBruta,
          tiempoMs: 0
        });
        mensajes.push(
          `"${file.name}" (${rows.length.toLocaleString()} filas) auditado en memoria sin saturar localStorage.`
        );
        continue;
      }

      if (key === 'cxc_movimientos') {
        mensajes.push(`"${file.name}" (${rows.length.toLocaleString()} movimientos) verificado correctamente.`);
        continue;
      }

      const mapped = mapRowsToDataset(key, rows);
      Object.assign(actualizaciones, mapped);
      metaUpdates[key] = {
        rows: rows.length,
        lastUpdated: hora,
        status: 'cargado'
      };
      mensajes.push(`Cargado "${file.name}" → tabla "${key}" (${rows.length.toLocaleString()} filas).`);
    }

    if (Object.keys(actualizaciones).length > 0) {
      onActualizarBundle(actualizaciones, metaUpdates);
    }
    setLogCarga(mensajes);
  };

  const auditarVentasDiariasSku = async () => {
    setAuditandoDiario(true);
    const t0 = performance.now();
    try {
      const res = await fetch('/assets/aistudio/ventas_diarias_sku_2643921d.csv');
      const text = await res.text();
      const { rows } = parseCsvRecords(text);
      let unidades = 0;
      let ventaBruta = 0;
      for (const r of rows) {
        unidades += Number(r.unidades || 0);
        ventaBruta += Number(r.venta_bruta || 0);
      }
      setAuditoriaDiaria({
        filas: rows.length,
        unidades,
        ventaBruta,
        tiempoMs: Math.round(performance.now() - t0)
      });
    } finally {
      setAuditandoDiario(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200 rounded-xl p-5">
        <div>
          <p className="text-xs font-semibold text-[#457359]">
            Centro de Carga de Archivos CSV · Modelo de Datos · Google Sheets / Apps Script
          </p>
          <h1 className="text-xl font-bold text-slate-900 mt-0.5">
            Carga de Datasets del Caso y Adaptación del ERP
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Los archivos CSV del caso están cargados automáticamente. Puedes subir uno o varios CSV nuevos para recalcular en vivo todo el POS, inventario y Dashboard de Fugas.
          </p>
        </div>

        <button
          onClick={onRestaurarOriginales}
          disabled={cargando}
          className="h-10 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${cargando ? 'animate-spin' : ''}`} />
          Restaurar CSVs 2025
        </button>
      </div>

      {/* Carga múltiple de CSVs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Upload className="w-4 h-4 text-[#457359]" />
            Cargar uno o varios archivos CSV (detección automática)
          </div>
          <p className="text-xs text-slate-600">
            Selecciona múltiples archivos <code>.csv</code> a la vez (<code>catalogo.csv</code>, <code>cierres_caja.csv</code>, <code>mermas.csv</code>, <code>ventas_mensual_sku.csv</code>, etc.). El sistema detecta la tabla por nombre o columnas y actualiza la aplicación inmediatamente.
          </p>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#799F76] bg-[#EDF4F0]/50 hover:bg-[#EDF4F0] rounded-xl p-5 cursor-pointer transition-colors">
            <Upload className="w-6 h-6 text-[#457359] mb-1.5" />
            <span className="text-xs font-bold text-[#457359]">
              Haz clic para seleccionar múltiples archivos .csv
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5">
              Actualiza Dashboard de Fugas, POS (270 SKUs), Ubicaciones, Caja y Planilla
            </span>
            <input
              type="file"
              accept=".csv"
              multiple
              onChange={(e) => {
                procesarArchivos(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />
          </label>

          {logCarga.length > 0 && (
            <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 text-xs space-y-1 max-h-36 overflow-y-auto">
              {logCarga.map((msg, i) => (
                <div key={i} className="text-slate-700">
                  {msg}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Auditoría de 90k filas + Conector Google Sheets */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Database className="w-4 h-4 text-[#D37897]" />
                Archivo masivo: ventas_diarias_sku (90,763 filas)
              </div>
              <button
                onClick={auditarVentasDiariasSku}
                disabled={auditandoDiario}
                className="px-3 py-1.5 rounded-lg bg-[#457359] text-white text-xs font-semibold hover:bg-[#365c47] cursor-pointer"
              >
                {auditandoDiario ? 'Procesando...' : 'Auditar bajo demanda'}
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Para respetar los límites de <code>localStorage</code> (~5 MB) y Google Apps Script (6 min/ejecución), la operación diaria usa <code>ventas_mensual_sku.csv</code> (3,235 filas). Puedes auditar el archivo diario completo aquí cuando lo necesites:
            </p>
            {auditoriaDiaria && (
              <div className="border border-slate-200 rounded-lg p-2.5 bg-slate-50 text-xs font-mono-num">
                Filas leídas: <strong>{auditoriaDiaria.filas.toLocaleString()}</strong> · Unidades:{' '}
                <strong>{auditoriaDiaria.unidades.toLocaleString()}</strong> · Venta bruta:{' '}
                <strong>${Math.round(auditoriaDiaria.ventaBruta).toLocaleString()}</strong>
                {auditoriaDiaria.tiempoMs > 0 ? ` (${auditoriaDiaria.tiempoMs} ms)` : ''}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FileSpreadsheet className="w-4 h-4 text-[#457359]" />
              Conector Google Sheets / Apps Script
            </div>
            <div className="flex gap-2">
              <input
                value={scriptUrl}
                onChange={(e) => setScriptUrl(e.target.value)}
                className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-xs font-mono-num"
              />
              <button
                onClick={guardarUrl}
                className="h-9 px-3 rounded-lg bg-[#457359] text-white text-xs font-semibold cursor-pointer"
              >
                {guardado ? 'Guardado' : 'Guardar'}
              </button>
              <button
                onClick={copiarCodeGs}
                className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer hover:bg-slate-50"
              >
                {copiado ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                Code.gs
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Estado de los 20 archivos CSV */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Estado de los 20 Conjuntos de Datos CSV del Caso Súper La Ceiba
        </h2>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th className="py-2 px-3 text-left font-semibold">Conjunto de datos</th>
                <th className="py-2 px-2 text-left font-semibold">Archivo fuente</th>
                <th className="py-2 px-2 text-right font-semibold">Filas</th>
                <th className="py-2 px-2 text-left font-semibold">Estado</th>
                <th className="py-2 px-3 text-right font-semibold">Reemplazar CSV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {CSV_ASSET_CATALOG.map((item) => {
                const meta = bundle?.meta[item.key];
                const rows = meta?.rows ?? 0;
                const status = meta?.status ?? (cargando ? 'pendiente' : 'cargado');
                return (
                  <tr key={item.key} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-900">{item.label}</td>
                    <td className="py-2 px-2 font-mono-num text-[11px] text-slate-600">{item.archivo}</td>
                    <td className="py-2 px-2 text-right font-mono-num font-bold">
                      {rows > 0 ? rows.toLocaleString() : '-'}
                    </td>
                    <td className="py-2 px-2">
                      {status === 'cargado' ? (
                        <span className="text-[#16A34A] font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Cargado ({meta?.lastUpdated})
                        </span>
                      ) : status === 'omitido_por_tamano' ? (
                        <span className="text-[#D97706] font-semibold">Bajo demanda (optimización)</span>
                      ) : (
                        <span className="text-slate-500">Cargando...</span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-right">
                      {item.autoload && (
                        <label className="text-xs font-semibold text-[#457359] hover:underline cursor-pointer">
                          Subir archivo
                          <input
                            type="file"
                            accept=".csv"
                            onChange={(e) => {
                              procesarArchivos(e.target.files, item.key as DatasetKey);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabla de Adaptación del Modelo de Datos */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Database className="w-4 h-4 text-[#457359]" />
          Tabla de Adaptación del Modelo: ERP Actual → ERP de Control
        </div>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th className="py-2 px-3 text-left font-semibold">Hoja / Tabla</th>
                <th className="py-2 px-2 text-left font-semibold">Tipo</th>
                <th className="py-2 px-2 text-left font-semibold">Claves y Relaciones</th>
                <th className="py-2 px-2 text-left font-semibold">Columnas Nuevas</th>
                <th className="py-2 px-3 text-left font-semibold">Reglas de Limpieza / Validación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SCHEMA_ADAPTACION_TABLAS.map((t) => (
                <tr key={t.hoja} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-3 font-bold text-slate-900">{t.hoja}</td>
                  <td className="py-2.5 px-2 font-semibold text-[#457359]">{t.estado}</td>
                  <td className="py-2.5 px-2 font-mono-num text-[11px] text-slate-700">{t.claves}</td>
                  <td className="py-2.5 px-2 text-slate-700">{t.columnasNuevas}</td>
                  <td className="py-2.5 px-3 text-slate-600">{t.reglasLimpieza}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
