import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { obrasService } from '../services';
import { ArrowLeft, MapPin } from 'lucide-react';

const ObraFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    cliente: '',
    direccion: '',
    telefono: '',
    referencia: '',
    latitud: '',
    longitud: '',
    link_google_maps: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEdit) {
      cargarObra();
    }
  }, [id]);

  const cargarObra = async () => {
    try {
      const response = await obrasService.getById(id);
      setFormData(response.data);
    } catch (err) {
      setError('Error cargando la obra');
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const capturarUbicacion = () => {
    if (!navigator.geolocation) {
      alert('Tu navegador no soporta geolocalización');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setFormData({
          ...formData,
          latitud: lat.toString(),
          longitud: lng.toString(),
          link_google_maps: `https://www.google.com/maps?q=${lat},${lng}`
        });
      },
      (error) => {
        alert('Error obteniendo ubicación: ' + error.message);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isEdit) {
        await obrasService.update(id, formData);
      } else {
        const response = await obrasService.create(formData);
        navigate(`/obras/${response.data.id}`);
        return;
      }
      navigate(`/obras/${id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Error guardando la obra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEdit ? 'Editar Obra' : 'Nueva Obra'}
            </h1>
          </div>
        </div>
      </header>

      {/* Formulario */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Cliente */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cliente <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="cliente"
                value={formData.cliente}
                onChange={handleChange}
                className="input"
                placeholder="Nombre del cliente"
                required
              />
            </div>

            {/* Dirección */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dirección <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                className="input"
                placeholder="Dirección de la obra"
                required
              />
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <input
                type="tel"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                className="input"
                placeholder="+54 11 1234-5678"
              />
            </div>

            {/* Referencia */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Referencia
              </label>
              <textarea
                name="referencia"
                value={formData.referencia}
                onChange={handleChange}
                className="input"
                rows="3"
                placeholder="Información adicional, referencias de ubicación, etc."
              />
            </div>

            {/* GPS */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ubicación GPS
              </label>
              <button
                type="button"
                onClick={capturarUbicacion}
                className="btn btn-secondary inline-flex items-center gap-2 mb-3"
              >
                <MapPin className="w-5 h-5" />
                Capturar Ubicación Actual
              </button>
              
              {formData.link_google_maps && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800 mb-2">
                    ✓ Ubicación capturada correctamente
                  </p>
                  <a
                    href={formData.link_google_maps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    Ver en Google Maps
                  </a>
                </div>
              )}
            </div>

            {/* Botones */}
            <div className="flex items-center gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary flex-1 disabled:opacity-50"
              >
                {loading ? 'Guardando...' : isEdit ? 'Actualizar Obra' : 'Crear Obra'}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default ObraFormPage;
