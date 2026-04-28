import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCartStore } from '../../stores/cartStore';
import { useAuthStore } from '../../stores/authStore';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { normalizeDisplayText } from '../../utils/text';

type CheckoutForm = {
  nombre_completo: string;
  direccion_linea1: string;
  direccion_linea2: string;
  ciudad: string;
  departamento: string;
  codigo_postal: string;
  telefono: string;
  metodo_pago: string;
  metodo_envio_id: string;
};

type DireccionGuardada = {
  id: number;
  nombre_completo: string | null;
  direccion_linea1: string;
  direccion_linea2: string | null;
  ciudad: string;
  departamento: string | null;
  codigo_postal: string | null;
  telefono: string | null;
  principal: boolean;
};

type PerfilData = {
  email: string;
  nombre: string | null;
  apellido: string | null;
  telefono: string | null;
};

type MetodoEnvio = {
  id: number;
  nombre: string;
  costo: number | string;
  tiempo_estimado_dias?: number | null;
};

type OrdenCreada = {
  id: number;
  codigo: string;
  total: number | string;
  metodo_pago: string | null;
};

type PagoSimuladoResponse = {
  estado: 'pagado' | 'pendiente' | 'rechazado';
  message: string;
};

type PaymentForm = {
  card_holder: string;
  card_number: string;
  card_expiry: string;
  card_cvv: string;
};

const STEPS = ['Identificacion', 'Direccion', 'Envio', 'Pago', 'Revision'] as const;

function sanitizeCardNumber(value: string) {
  return value.replace(/\D/g, '').slice(0, 19);
}

function formatCardNumber(value: string) {
  return sanitizeCardNumber(value).replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function isValidExpiry(value: string) {
  if (!/^\d{2}\/\d{2}$/.test(value)) return false;
  const [monthRaw, yearRaw] = value.split('/');
  const month = Number(monthRaw);
  const year = Number(yearRaw);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  return true;
}

function maskCardNumber(value: string) {
  const digits = sanitizeCardNumber(value);
  if (digits.length < 4) return '****';
  return `**** **** **** ${digits.slice(-4)}`;
}

export function Checkout() {
  const { items, totalPrice, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [overrides, setOverrides] = useState<Partial<CheckoutForm>>({});
  const [selectedAddressId, setSelectedAddressId] = useState<number | 'manual' | null>(null);
  const [loading, setLoading] = useState(false);
  const [paymentForm, setPaymentForm] = useState<PaymentForm>({
    card_holder: '',
    card_number: '',
    card_expiry: '',
    card_cvv: '',
  });

  const { data: perfil } = useQuery<PerfilData>({
    queryKey: ['perfil'],
    queryFn: () => api.get('/auth/me').then((r) => r.data.data),
    enabled: isAuthenticated,
  });

  const { data: direcciones = [] } = useQuery<DireccionGuardada[]>({
    queryKey: ['mis-direcciones'],
    queryFn: () => api.get('/auth/me/direcciones').then((r) => r.data.data),
    enabled: isAuthenticated,
  });

  const { data: metodosEnvio = [] } = useQuery<MetodoEnvio[]>({
    queryKey: ['metodos-envio'],
    queryFn: () => api.get('/ordenes/metodos-envio').then((r) => r.data.data),
    enabled: isAuthenticated,
  });

  const metodoEnvioDefault = metodosEnvio[0];
  const dirPrincipal = direcciones.find((direccion) => direccion.principal) ?? direcciones[0];
  const dirSeleccionada = selectedAddressId && selectedAddressId !== 'manual'
    ? direcciones.find((direccion) => direccion.id === selectedAddressId)
    : undefined;
  const dir = selectedAddressId === 'manual' ? undefined : dirSeleccionada ?? dirPrincipal;

  const form: CheckoutForm = {
    nombre_completo: overrides.nombre_completo ?? dir?.nombre_completo ?? `${perfil?.nombre ?? ''} ${perfil?.apellido ?? ''}`.trim(),
    direccion_linea1: overrides.direccion_linea1 ?? dir?.direccion_linea1 ?? '',
    direccion_linea2: overrides.direccion_linea2 ?? dir?.direccion_linea2 ?? '',
    ciudad: overrides.ciudad ?? dir?.ciudad ?? '',
    departamento: overrides.departamento ?? dir?.departamento ?? '',
    codigo_postal: overrides.codigo_postal ?? dir?.codigo_postal ?? '',
    telefono: overrides.telefono ?? dir?.telefono ?? perfil?.telefono ?? '',
    metodo_pago: 'tarjeta',
    metodo_envio_id: overrides.metodo_envio_id ?? (metodoEnvioDefault ? String(metodoEnvioDefault.id) : ''),
  };

  const selectedShipping = useMemo(
    () => metodosEnvio.find((metodo) => String(metodo.id) === form.metodo_envio_id),
    [form.metodo_envio_id, metodosEnvio]
  );

  const update = (name: keyof CheckoutForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setOverrides((prev) => ({ ...prev, [name]: e.target.value }));

  const updatePayment = (name: keyof PaymentForm) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawValue = e.target.value;
      if (name === 'card_number') {
        setPaymentForm((prev) => ({ ...prev, card_number: formatCardNumber(rawValue) }));
        return;
      }
      if (name === 'card_expiry') {
        setPaymentForm((prev) => ({ ...prev, card_expiry: formatExpiry(rawValue) }));
        return;
      }
      if (name === 'card_cvv') {
        setPaymentForm((prev) => ({ ...prev, card_cvv: rawValue.replace(/\D/g, '').slice(0, 4) }));
        return;
      }
      setPaymentForm((prev) => ({ ...prev, [name]: rawValue }));
    };

  const handleSelectAddress = (value: string) => {
    if (value === 'manual') {
      setSelectedAddressId('manual');
      setOverrides({});
      return;
    }

    const nextId = Number(value);
    setSelectedAddressId(Number.isNaN(nextId) ? null : nextId);
    setOverrides((prev) => ({
      nombre_completo: prev.nombre_completo,
      direccion_linea1: prev.direccion_linea1,
      direccion_linea2: prev.direccion_linea2,
      ciudad: prev.ciudad,
      departamento: prev.departamento,
      codigo_postal: prev.codigo_postal,
      telefono: prev.telefono,
      metodo_envio_id: prev.metodo_envio_id,
    }));
  };

  const isStepValid = (stepToValidate: number) => {
    if (stepToValidate === 0) {
      return Boolean(perfil?.email && form.nombre_completo && form.telefono);
    }

    if (stepToValidate === 1) {
      return Boolean(form.direccion_linea1 && form.ciudad);
    }

    if (stepToValidate === 2) {
      return Boolean(form.metodo_envio_id);
    }

    if (stepToValidate === 3) {
      const cardDigits = sanitizeCardNumber(paymentForm.card_number);
      return Boolean(
        paymentForm.card_holder.trim()
          && cardDigits.length >= 13
          && cardDigits.length <= 19
          && isValidExpiry(paymentForm.card_expiry)
          && /^\d{3,4}$/.test(paymentForm.card_cvv)
      );
    }

    return true;
  };

  const handleNextStep = () => {
    if (!isStepValid(step)) {
      toast.error('Completa los campos requeridos antes de continuar');
      return;
    }
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };

  const handlePrevStep = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) {
      toast.error('Tu carrito esta vacio');
      return;
    }

    if (!perfil?.email) {
      toast.error('Tu cuenta no tiene un email valido para procesar el pago');
      return;
    }

    if (!isStepValid(0) || !isStepValid(1) || !isStepValid(2) || !isStepValid(3)) {
      toast.error('Revisa los datos del checkout antes de confirmar');
      return;
    }

    setLoading(true);
    try {
      const hasManualAddressChanges = ['nombre_completo', 'direccion_linea1', 'direccion_linea2', 'ciudad', 'departamento', 'codigo_postal', 'telefono']
        .some((field) => field in overrides);
      const usingSavedAddress = selectedAddressId !== 'manual' && Boolean(dir?.id) && !hasManualAddressChanges;

      const orden = await api.post('/ordenes', {
        items: items.map((item) => ({ producto_id: item.id, cantidad: item.cantidad })),
        direccionId: usingSavedAddress ? dir?.id : undefined,
        direccion: usingSavedAddress
          ? undefined
          : {
              nombre_completo: form.nombre_completo,
              direccion_linea1: form.direccion_linea1,
              direccion_linea2: form.direccion_linea2,
              ciudad: form.ciudad,
              departamento: form.departamento,
              codigo_postal: form.codigo_postal,
              telefono: form.telefono,
            },
        metodoPago: 'tarjeta',
        metodoEnvioId: form.metodo_envio_id ? Number(form.metodo_envio_id) : undefined,
      }).then((r) => r.data.data as OrdenCreada);

      const pago = await api.post('/pagos/simulado/cobrar', {
        ordenId: orden.id,
        email: perfil.email,
        cardNumber: sanitizeCardNumber(paymentForm.card_number),
        cardHolder: paymentForm.card_holder.trim(),
      }).then((r) => r.data.data as PagoSimuladoResponse);

      if (pago.estado === 'pagado') {
        clearCart();
        toast.success('Pago aprobado y pedido confirmado');
        navigate('/mis-pedidos');
        return;
      }

      if (pago.estado === 'pendiente') {
        toast('Pedido creado. Pago pendiente de validacion manual');
        navigate('/mis-pedidos');
        return;
      }

      toast.error('Pedido creado, pero el pago fue rechazado');
      navigate('/mis-pedidos');
    } catch (error: unknown) {
      const message = typeof error === 'object' && error !== null && 'response' in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Error al procesar la orden')
        : 'Error al procesar la orden';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <p>Debes <a href="/login" className="text-blue-600 underline">iniciar sesion</a> para completar la compra.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-2 space-y-4">
        <h1 className="text-2xl font-bold">Checkout</h1>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          {STEPS.map((stepName, index) => (
            <button
              key={stepName}
              type="button"
              onClick={() => {
                if (index <= step || isStepValid(step)) {
                  setStep(index);
                }
              }}
              className={`rounded-lg border px-3 py-2 text-xs md:text-sm ${
                index === step
                  ? 'bg-blue-600 text-white border-blue-600'
                  : index < step
                    ? 'bg-green-50 text-green-700 border-green-300'
                    : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              {index + 1}. {stepName}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-gray-200 bg-white p-4 space-y-4">
          {step === 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Identificacion</h2>
              <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-sm text-blue-800">
                <p className="font-medium">Cuenta autenticada</p>
                <p className="mt-1">{perfil?.nombre || 'Cliente'} {perfil?.apellido || ''}</p>
                <p>{perfil?.email || 'Sin email registrado'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Nombre completo</label>
                <input
                  value={form.nombre_completo}
                  onChange={update('nombre_completo')}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Numero celular</label>
                <input
                  value={form.telefono}
                  onChange={update('telefono')}
                  className="input-field"
                  inputMode="tel"
                  required
                />
              </div>
              {!perfil?.email && (
                <p className="text-sm text-red-600">Tu cuenta necesita un email valido para poder simular el pago.</p>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Direccion</h2>

              {direcciones.length > 0 && (
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 space-y-2">
                  <p className="text-sm font-medium">Selecciona una direccion guardada</p>
                  <select
                    value={selectedAddressId === 'manual' ? 'manual' : selectedAddressId ?? dirPrincipal?.id ?? ''}
                    onChange={(e) => handleSelectAddress(e.target.value)}
                    className="input-field"
                  >
                    {direcciones.map((direccion) => (
                      <option key={direccion.id} value={direccion.id}>
                        {direccion.principal ? 'Principal - ' : ''}
                        {normalizeDisplayText(direccion.direccion_linea1)} - {normalizeDisplayText(direccion.ciudad)}
                      </option>
                    ))}
                    <option value="manual">Ingresar otra direccion manualmente</option>
                  </select>
                </div>
              )}

              {([
                { name: 'direccion_linea1', label: 'Direccion' },
                { name: 'direccion_linea2', label: 'Direccion complementaria' },
                { name: 'ciudad', label: 'Ciudad' },
                { name: 'departamento', label: 'Departamento' },
                { name: 'codigo_postal', label: 'Codigo postal' },
              ] as { name: keyof CheckoutForm; label: string }[]).map(({ name, label }) => (
                <div key={name}>
                  <label className="block text-sm font-medium mb-1">{label}</label>
                  <input
                    value={form[name]}
                    onChange={update(name)}
                    className="input-field"
                    required={!['departamento', 'direccion_linea2', 'codigo_postal'].includes(name)}
                  />
                </div>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Envio</h2>
              <div>
                <label className="block text-sm font-medium mb-1">Metodo de envio</label>
                <select value={form.metodo_envio_id} onChange={update('metodo_envio_id')} className="input-field" required>
                  <option value="">Selecciona un metodo de envio</option>
                  {metodosEnvio.map((metodo) => (
                    <option key={metodo.id} value={metodo.id}>
                      {normalizeDisplayText(metodo.nombre)} - S/ {Number(metodo.costo).toFixed(2)}
                      {metodo.tiempo_estimado_dias ? ` - ${metodo.tiempo_estimado_dias} dia(s)` : ''}
                    </option>
                  ))}
                </select>
              </div>
              {selectedShipping && (
                <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-sm text-blue-800">
                  <p className="font-medium">Seleccion actual</p>
                  <p>{normalizeDisplayText(selectedShipping.nombre)} - S/ {Number(selectedShipping.costo).toFixed(2)}</p>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Pago (simulacion)</h2>
              <p className="text-xs text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
                Esta pasarela es artesanal y simula el cobro. Terminaciones de tarjeta: <b>0002</b> (rechazo), <b>0003</b> (pendiente), cualquier otra (aprobado).
              </p>

              <div>
                <label className="block text-sm font-medium mb-1">Titular de la tarjeta</label>
                <input
                  className="input-field"
                  value={paymentForm.card_holder}
                  onChange={updatePayment('card_holder')}
                  placeholder="Nombres y apellidos"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Numero de tarjeta</label>
                <input
                  className="input-field"
                  value={paymentForm.card_number}
                  onChange={updatePayment('card_number')}
                  placeholder="4111 1111 1111 1111"
                  inputMode="numeric"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Vencimiento</label>
                  <input
                    className="input-field"
                    value={paymentForm.card_expiry}
                    onChange={updatePayment('card_expiry')}
                    placeholder="MM/YY"
                    inputMode="numeric"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">CVV</label>
                  <input
                    className="input-field"
                    value={paymentForm.card_cvv}
                    onChange={updatePayment('card_cvv')}
                    placeholder="123"
                    inputMode="numeric"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Revision</h2>

              <div className="rounded-xl border border-gray-200 p-3 text-sm">
                <p className="font-medium">Identificacion</p>
                <p>{perfil?.nombre || 'Cliente'} {perfil?.apellido || ''}</p>
                <p>{perfil?.email}</p>
                <p>Celular: {form.telefono}</p>
              </div>

              <div className="rounded-xl border border-gray-200 p-3 text-sm">
                <p className="font-medium">Direccion de envio</p>
                <p>{form.nombre_completo}</p>
                <p>{normalizeDisplayText(form.direccion_linea1)}{form.direccion_linea2 ? `, ${normalizeDisplayText(form.direccion_linea2)}` : ''}</p>
                <p>{[form.ciudad, form.departamento, form.codigo_postal].filter(Boolean).map((value) => normalizeDisplayText(value)).join(', ')}</p>
                <p>{form.telefono}</p>
              </div>

              <div className="rounded-xl border border-gray-200 p-3 text-sm">
                <p className="font-medium">Envio</p>
                <p>{selectedShipping ? `${normalizeDisplayText(selectedShipping.nombre)} - S/ ${Number(selectedShipping.costo).toFixed(2)}` : 'No seleccionado'}</p>
              </div>

              <div className="rounded-xl border border-gray-200 p-3 text-sm">
                <p className="font-medium">Pago</p>
                <p>Tarjeta: {maskCardNumber(paymentForm.card_number)}</p>
                <p>Titular: {paymentForm.card_holder || '-'}</p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={handlePrevStep}
              disabled={step === 0 || loading}
              className="px-4 py-2 rounded-lg border border-gray-300 text-sm disabled:opacity-50"
            >
              Atras
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNextStep}
                disabled={loading}
                className="btn-primary"
              >
                Continuar
              </button>
            ) : (
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Procesando...' : 'Confirmar pedido'}
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card h-fit">
        <h2 className="text-xl font-bold mb-4">Resumen del pedido</h2>
        {items.map((i) => (
          <div key={i.id} className="flex justify-between text-sm py-2 border-b">
            <span>{i.nombre} <span className="text-gray-500">x{i.cantidad}</span></span>
            <span>S/ {(i.precio * i.cantidad).toFixed(2)}</span>
          </div>
        ))}
        <div className="flex justify-between text-sm text-gray-500 mt-3">
          <span>Subtotal</span>
          <span>S/ {totalPrice().toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-500">
          <span>IGV (18%)</span>
          <span>S/ {(totalPrice() * 0.18).toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-lg mt-3 pt-3 border-t">
          <span>Total</span>
          <span>S/ {(totalPrice() * 1.18).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
