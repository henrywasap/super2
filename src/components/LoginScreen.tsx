import React, { useState } from 'react';
import { EmpleadoPlanilla } from '../data/ceiba2025';
import { AlertCircle, LogIn, Settings, Store } from 'lucide-react';

export type RolAcceso = 'Admin' | 'Ventas y Caja' | 'Bodega';

export interface UsuarioSesion {
  usuario: string;
  nombre: string;
  puesto: string;
  rol: RolAcceso;
}

interface CuentaDefinida extends UsuarioSesion {
  password: string;
  bloqueado?: boolean;
  motivoBloqueo?: string;
}

interface LoginScreenProps {
  empleados: EmpleadoPlanilla[];
  onLoginSuccess: (sesion: UsuarioSesion) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ empleados, onLoginSuccess }) => {
  const [usuarioInput, setUsuarioInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mostrarConfigApi, setMostrarConfigApi] = useState(false);
  const [scriptUrl, setScriptUrl] = useState(
    () =>
      localStorage.getItem('msa_apps_script_url') ||
      'https://script.google.com/macros/s/AKfycbzfH6GzKli0aKOhono9RPZzQA_crDKOxjPv-6x_tC-K0wj8plQDK71EYIKmiaLrn_37/exec'
  );
  const [urlGuardada, setUrlGuardada] = useState(false);

  const construirCuentas = (): CuentaDefinida[] => {
    const base: CuentaDefinida[] = [
      {
        usuario: 'admin',
        password: '1234',
        nombre: 'Don Rigoberto Alvarado',
        puesto: 'Propietario / Gerencia General',
        rol: 'Admin'
      },
      {
        usuario: 'bodega',
        password: '1234',
        nombre: 'Wilfredo Cruz',
        puesto: 'Jefe de Bodega',
        rol: 'Bodega'
      },
      {
        usuario: 'ventasbodega',
        password: '1234',
        nombre: 'Marta Hernández',
        puesto: 'Cajera / Sala de Ventas',
        rol: 'Ventas y Caja'
      }
    ];

    const desdeCsv: CuentaDefinida[] = empleados.map((e) => {
      const areaLower = e.area.toLowerCase();
      const puestoLower = e.puesto.toLowerCase();
      let rol: RolAcceso = 'Ventas y Caja';
      if (areaLower.includes('admin') || areaLower.includes('compra')) rol = 'Admin';
      else if (areaLower.includes('bodega')) rol = 'Bodega';
      else if (puestoLower.includes('cajer') || areaLower.includes('caja') || areaLower.includes('sala')) {
        rol = 'Ventas y Caja';
      }

      const partes = e.nombre
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .split(/\s+/);
      const userSlug =
        partes.length >= 2 ? `${partes[0][0]}${partes[1]}` : partes[0] || e.id.toLowerCase();

      return {
        usuario: userSlug,
        password: '1234',
        nombre: e.nombre,
        puesto: e.puesto,
        rol,
        bloqueado: e.estado === 'Despedido',
        motivoBloqueo:
          e.estado === 'Despedido'
            ? `Acceso revocado: empleado dado de baja el ${e.fechaSalida || '18/08/2025'}.`
            : undefined
      };
    });

    return [...base, ...desdeCsv];
  };

  const manejarLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const u = usuarioInput.trim().toLowerCase();
    const p = passwordInput.trim();

    const cuentas = construirCuentas();
    const match = cuentas.find((c) => c.usuario.toLowerCase() === u && c.password === p);

    if (!match) {
      setErrorMsg('Usuario o contraseña incorrectos.');
      return;
    }

    if (match.bloqueado) {
      setErrorMsg(match.motivoBloqueo || 'Usuario inactivo en el sistema.');
      return;
    }

    onLoginSuccess({
      usuario: match.usuario,
      nombre: match.nombre,
      puesto: match.puesto,
      rol: match.rol
    });
  };

  const autocompletar = (user: string) => {
    setUsuarioInput(user);
    setPasswordInput('1234');
    setErrorMsg(null);
  };

  const guardarUrl = () => {
    localStorage.setItem('msa_apps_script_url', scriptUrl.trim());
    setUrlGuardada(true);
    setTimeout(() => setUrlGuardada(false), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[#F4F6F9]">
      <div className="w-full max-w-[440px] bg-white border border-slate-200 rounded-2xl p-8 space-y-5 shadow-sm">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-[#457359] text-white flex items-center justify-center mx-auto">
            <Store className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#457359] tracking-tight">
            Súper La Ceiba · ERP
          </h1>
          <p className="text-xs text-slate-500">
            Inicia sesión según tu perfil operativo y control de accesos
          </p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 bg-[#FEF2F2] border border-[#FECACA] text-[#DC2626] px-3.5 py-2.5 rounded-xl text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={manejarLogin} className="space-y-4">
          <div>
            <label htmlFor="loginUser" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Usuario
            </label>
            <input
              id="loginUser"
              type="text"
              required
              autoComplete="username"
              value={usuarioInput}
              onChange={(e) => setUsuarioInput(e.target.value)}
              placeholder="Ej. admin, bodega, ventasbodega"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#D37897]"
            />
          </div>

          <div>
            <label htmlFor="loginPass" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Contraseña
            </label>
            <input
              id="loginPass"
              type="password"
              required
              autoComplete="current-password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="••••"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#D37897]"
            />
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#D37897] hover:bg-[#c06383] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <LogIn className="w-4 h-4" />
            Ingresar al Sistema
          </button>
        </form>

        <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 space-y-1.5">
          <div className="font-bold text-slate-800">
            Perfiles disponibles (clave respaldo: <span className="font-mono-num">1234</span>):
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => autocompletar('admin')}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-[#457359] text-slate-800 font-semibold cursor-pointer"
            >
              admin (Don Rigoberto)
            </button>
            <button
              type="button"
              onClick={() => autocompletar('bodega')}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-[#457359] text-slate-800 font-semibold cursor-pointer"
            >
              bodega (Wilfredo Cruz)
            </button>
            <button
              type="button"
              onClick={() => autocompletar('ventasbodega')}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-[#457359] text-slate-800 font-semibold cursor-pointer"
            >
              ventasbodega (Marta Hernández)
            </button>
            <button
              type="button"
              onClick={() => autocompletar('korellana')}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#FECACA] hover:border-[#DC2626] text-[#DC2626] font-semibold cursor-pointer"
            >
              korellana (Baja 18-ago)
            </button>
          </div>
          <p className="text-[11px] text-slate-500 pt-1">
            También puedes ingresar con las iniciales de cualquier empleado activo de <code>empleados.csv</code> (ej. <code>cmejia</code>, <code>palas</code>, <code>lportillo</code>).
          </p>
        </div>

        <div className="pt-2 border-t border-slate-200 text-center">
          <button
            type="button"
            onClick={() => setMostrarConfigApi((v) => !v)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            Configurar URL de Google Apps Script
          </button>

          {mostrarConfigApi && (
            <div className="mt-3 text-left space-y-1.5">
              <label className="block text-[11px] font-semibold text-slate-600">
                URL Web App (Google Sheets)
              </label>
              <div className="flex gap-2">
                <input
                  value={scriptUrl}
                  onChange={(e) => setScriptUrl(e.target.value)}
                  className="flex-1 h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-mono-num"
                />
                <button
                  type="button"
                  onClick={guardarUrl}
                  className="h-9 px-3 rounded-lg bg-[#EDF4F0] text-[#457359] text-xs font-bold cursor-pointer"
                >
                  {urlGuardada ? 'Listo' : 'Guardar'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
