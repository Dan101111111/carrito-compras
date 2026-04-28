import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { FaMapMarkedAlt, FaPen, FaPlus, FaStar, FaTrash } from 'react-icons/fa';

type PerfilResponse = {
  id: number;
  email: string;
  nombre: string | null;
  apellido: string | null;
  telefono: string | null;
  rol_id: number;
};

type PerfilForm = {
  nombre: string;
  apellido: string;
  telefono: string;
};

type Direccion = {
  id: number;
  nombre_completo: string | null;
  direccion_linea1: string;
  direccion_linea2: string | null;
  ciudad: string;
  departamento: string | null;
  codigo_postal: string | null;
  telefono: string | null;
  principal: boolean;
  created_at: string;
};

type DireccionForm = {
  direccion_linea1: string;
  direccion_linea2: string;
  ciudad: string;
  departamento: string;
  codigo_postal: string;
  principal: boolean;
};

const emptyDireccionForm: DireccionForm = {
  direccion_linea1: '',
  direccion_linea2: '',
  ciudad: '',
  departamento: '',
  codigo_postal: '',
  principal: false,
};

function toDireccionForm(direccion?: Direccion): DireccionForm {
  if (!direccion) return emptyDireccionForm;

  return {
    direccion_linea1: direccion.direccion_linea1,
    direccion_linea2: direccion.direccion_linea2 ?? '',
    ciudad: direccion.ciudad,
    departamento: direccion.departamento ?? '',
    codigo_postal: direccion.codigo_postal ?? '',
    principal: direccion.principal,
  };
}

export function Perfil() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Partial<PerfilForm>>({});
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [addressDraft, setAddressDraft] = useState<DireccionForm>(emptyDireccionForm);

  const { data, isLoading } = useQuery<PerfilResponse>({
    queryKey: ['perfil'],
    queryFn: () => api.get('/auth/me').then((r) => r.data.data),
  });

  const { data: direcciones = [], isLoading: isLoadingAddresses } = useQuery<Direccion[]>({
    queryKey: ['mis-direcciones'],
    queryFn: () => api.get('/auth/me/direcciones').then((r) => r.data.data),
  });

  const form: PerfilForm = {
    nombre: draft.nombre ?? data?.nombre ?? '',
    apellido: draft.apellido ?? data?.apellido ?? '',
    telefono: draft.telefono ?? data?.telefono ?? '',
  };

  const updateMutation = useMutation({
    mutationFn: (payload: PerfilForm) => api.patch('/auth/me', payload).then((r) => r.data.data),
    onSuccess: async (updatedUser) => {
      useAuthStore.setState((state) => ({
        ...state,
        user: state.user
          ? {
              ...state.user,
              nombre: updatedUser.nombre,
            }
          : state.user,
      }));
      await queryClient.invalidateQueries({ queryKey: ['perfil'] });
      toast.success('Perfil actualizado correctamente');
    },
    onError: (error: unknown) => {
      const message = typeof error === 'object' && error !== null && 'response' in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'No se pudo actualizar el perfil')
        : 'No se pudo actualizar el perfil';
      toast.error(message);
    },
  });

  const saveAddressMutation = useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: DireccionForm }) => {
      if (id) {
        return api.patch(`/auth/me/direcciones/${id}`, payload).then((r) => r.data.data);
      }

      return api.post('/auth/me/direcciones', payload).then((r) => r.data.data);
    },
    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['mis-direcciones'] }),
        queryClient.invalidateQueries({ queryKey: ['perfil'] }),
      ]);
      setShowAddressForm(false);
      setEditingAddressId(null);
      setAddressDraft(emptyDireccionForm);
      toast.success(variables.id ? 'Dirección actualizada correctamente' : 'Dirección creada correctamente');
    },
    onError: (error: unknown) => {
      const message = typeof error === 'object' && error !== null && 'response' in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'No se pudo guardar la dirección')
        : 'No se pudo guardar la dirección';
      toast.error(message);
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/auth/me/direcciones/${id}`).then((r) => r.data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['mis-direcciones'] }),
        queryClient.invalidateQueries({ queryKey: ['perfil'] }),
      ]);
      toast.success('Dirección eliminada correctamente');
    },
    onError: (error: unknown) => {
      const message = typeof error === 'object' && error !== null && 'response' in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'No se pudo eliminar la dirección')
        : 'No se pudo eliminar la dirección';
      toast.error(message);
    },
  });

  const setPrincipalMutation = useMutation({
    mutationFn: (direccion: Direccion) => api.patch(`/auth/me/direcciones/${direccion.id}`, {
      ...toDireccionForm(direccion),
      principal: true,
    }).then((r) => r.data.data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['mis-direcciones'] }),
        queryClient.invalidateQueries({ queryKey: ['perfil'] }),
      ]);
      toast.success('Dirección principal actualizada');
    },
    onError: (error: unknown) => {
      const message = typeof error === 'object' && error !== null && 'response' in error
        ? ((error as { response?: { data?: { message?: string } } }).response?.data?.message || 'No se pudo actualizar la dirección principal')
        : 'No se pudo actualizar la dirección principal';
      toast.error(message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(form);
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveAddressMutation.mutate({ id: editingAddressId ?? undefined, payload: addressDraft });
  };

  const handleNewAddress = () => {
    setEditingAddressId(null);
    setAddressDraft({ ...emptyDireccionForm, principal: direcciones.length === 0 });
    setShowAddressForm(true);
  };

  const handleEditAddress = (direccion: Direccion) => {
    setEditingAddressId(direccion.id);
    setAddressDraft(toDireccionForm(direccion));
    setShowAddressForm(true);
  };

  const handleDeleteAddress = (direccion: Direccion) => {
    const confirmed = window.confirm(`¿Deseas eliminar la dirección de ${direccion.nombre_completo || direccion.ciudad}?`);
    if (!confirmed) return;
    deleteAddressMutation.mutate(direccion.id);
  };

  const handleCancelAddressForm = () => {
    setShowAddressForm(false);
    setEditingAddressId(null);
    setAddressDraft(emptyDireccionForm);
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Mi Perfil</h1>
        <p className="text-sm text-gray-600 mt-1">Administra tu información personal básica.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-white">
          <p className="text-xs text-gray-500 uppercase font-medium">Usuario</p>
          <p className="text-lg font-semibold text-gray-900 mt-1">{user?.nombre || data?.nombre || 'Usuario'}</p>
        </div>
        <div className="card bg-white">
          <p className="text-xs text-gray-500 uppercase font-medium">Correo</p>
          <p className="text-lg font-semibold text-gray-900 mt-1 break-all">{data?.email || '-'}</p>
        </div>
        <div className="card bg-white">
          <p className="text-xs text-gray-500 uppercase font-medium">Rol</p>
          <p className="text-lg font-semibold text-gray-900 mt-1">{data?.rol_id ?? '-'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card bg-white space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Datos personales</h2>

        {isLoading ? (
          <p className="text-sm text-gray-500">Cargando perfil...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre</label>
                <input value={form.nombre} onChange={(e) => setDraft({ ...draft, nombre: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Apellido</label>
                <input value={form.apellido} onChange={(e) => setDraft({ ...draft, apellido: e.target.value })} className="input-field" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Teléfono</label>
              <input value={form.telefono} onChange={(e) => setDraft({ ...draft, telefono: e.target.value })} className="input-field" placeholder="Ingresa tu teléfono" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Correo electrónico</label>
              <input value={data?.email || ''} className="input-field bg-gray-50" disabled />
            </div>

            <button type="submit" disabled={updateMutation.isPending} className="btn-primary">
              {updateMutation.isPending ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </>
        )}
      </form>

      <div className="card bg-white space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <FaMapMarkedAlt className="text-blue-600" />
              Mis direcciones
            </h2>
            <p className="text-sm text-gray-500 mt-1">Administra tus direcciones de envío y define cuál será la principal para autocompletar el checkout.</p>
          </div>
          <button type="button" onClick={handleNewAddress} className="btn-primary inline-flex items-center justify-center gap-2">
            <FaPlus />
            Nueva dirección
          </button>
        </div>

        {isLoadingAddresses ? (
          <p className="text-sm text-gray-500">Cargando direcciones...</p>
        ) : direcciones.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 px-4 py-8 text-center text-gray-500">
            Aún no tienes direcciones guardadas.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {direcciones.map((direccion) => (
              <div key={direccion.id} className="rounded-2xl border border-gray-200 p-4 space-y-3 bg-gray-50">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{direccion.nombre_completo || 'Sin nombre de referencia'}</p>
                    <p className="text-sm text-gray-500 mt-1">{direccion.direccion_linea1}</p>
                    {direccion.direccion_linea2 && <p className="text-sm text-gray-500">{direccion.direccion_linea2}</p>}
                    <p className="text-sm text-gray-500">{[direccion.ciudad, direccion.departamento, direccion.codigo_postal].filter(Boolean).join(', ')}</p>
                    {direccion.telefono && <p className="text-sm text-gray-500">Tel: {direccion.telefono}</p>}
                  </div>
                  {direccion.principal && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-semibold text-yellow-700">
                      <FaStar />
                      Principal
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => handleEditAddress(direccion)} className="px-3 py-2 rounded-lg border text-sm font-medium text-gray-700 hover:bg-white inline-flex items-center gap-2">
                    <FaPen />
                    Editar
                  </button>
                  {!direccion.principal && (
                    <button type="button" onClick={() => setPrincipalMutation.mutate(direccion)} className="px-3 py-2 rounded-lg border text-sm font-medium text-blue-700 hover:bg-white" disabled={setPrincipalMutation.isPending}>
                      Marcar principal
                    </button>
                  )}
                  <button type="button" onClick={() => handleDeleteAddress(direccion)} className="px-3 py-2 rounded-lg border text-sm font-medium text-red-600 hover:bg-white inline-flex items-center gap-2" disabled={deleteAddressMutation.isPending}>
                    <FaTrash />
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showAddressForm && (
          <form onSubmit={handleAddressSubmit} className="rounded-2xl border border-gray-200 p-5 space-y-4 bg-white">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-gray-900">{editingAddressId ? 'Editar dirección' : 'Nueva dirección'}</h3>
              <button type="button" onClick={handleCancelAddressForm} className="text-sm text-gray-500 hover:text-gray-700">
                Cancelar
              </button>
            </div>

            <p className="text-sm text-gray-500">
              El nombre y teléfono se tomarán de tus datos personales del perfil.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Dirección</label>
                <input value={addressDraft.direccion_linea1} onChange={(e) => setAddressDraft({ ...addressDraft, direccion_linea1: e.target.value })} className="input-field" required />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Dirección complementaria</label>
                <input value={addressDraft.direccion_linea2} onChange={(e) => setAddressDraft({ ...addressDraft, direccion_linea2: e.target.value })} className="input-field" placeholder="Departamento, referencia, interior, etc." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Ciudad</label>
                <input value={addressDraft.ciudad} onChange={(e) => setAddressDraft({ ...addressDraft, ciudad: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Departamento</label>
                <input value={addressDraft.departamento} onChange={(e) => setAddressDraft({ ...addressDraft, departamento: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Código postal</label>
                <input value={addressDraft.codigo_postal} onChange={(e) => setAddressDraft({ ...addressDraft, codigo_postal: e.target.value })} className="input-field" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
              <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={addressDraft.principal} onChange={(e) => setAddressDraft({ ...addressDraft, principal: e.target.checked })} />
                Usar como dirección principal
              </label>

              <button type="submit" disabled={saveAddressMutation.isPending} className="btn-primary sm:ml-auto">
                {saveAddressMutation.isPending ? 'Guardando dirección...' : editingAddressId ? 'Actualizar dirección' : 'Guardar dirección'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
