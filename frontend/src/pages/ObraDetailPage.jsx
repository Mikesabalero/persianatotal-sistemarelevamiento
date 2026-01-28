import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { obrasService, itemsService } from '../services';
import { 
  ArrowLeft, 
  Plus, 
  Edit, 
  Trash2, 
  Copy,
  MapPin,
  Phone,
  Calendar,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const ObraDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [obra, setObra] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cargarObra();
  }, [id]);

  const cargarObra = async () => {
    try {
      setLoading(true);
      const [obraRes, itemsRes] = await Promise.all([
        obrasService.getById(id),
        itemsService.getByObra(id)
      ]);
      setObra(obraRes.data);
      setItems(itemsRes.data);
    } catch (err) {
      setError('Error cargando la obra');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarItem = async (itemId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta cortina?')) return;
    
    try {
      await itemsService.delete(itemId);
      setItems(items.filter(i => i.id !== itemId));
    } catch (err) {
      alert('Error eliminando la cortina');
      console.error(err);
    }
  };

  const handleCambiarEstado = async (nuevoEstado) => {
    const mensaje = nuevoEstado === 'FINAL' 
      ? '¿Marcar esta obra como FINAL? No podrás editarla después.'
      : '¿Volver esta obra a BORRADOR?';
    
    if (!window.confirm(mensaje)) return;

    try {
      await obrasService.changeEstado(id, nuevoEstado);
      setObra({ ...obra, estado: nuevoEstado });
    } catch (err) {
      alert('Error cambiando el estado');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Cargando obra...</p>
        </div>
      </div>
    );
  }

  if (error || !obra) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error</h3>
          <p className="text-gray-600 mb-6">{error || 'Obra no encontrada'}</p>
          <Link to="/" className="btn btn-primary">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{obra.cliente}</h1>
                <p className="text-sm text-gray-600">{obra.direccion}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  obra.estado === 'BORRADOR'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {obra.estado}
              </span>
              {obra.estado === 'BORRADOR' ? (
                <button
                  onClick={() => handleCambiarEstado('FINAL')}
                  className="btn btn-primary inline-flex items-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Marcar como FINAL
                </button>
              ) : (
                <button
                  onClick={() => handleCambiarEstado('BORRADOR')}
                  className="btn btn-secondary"
                >
                  Volver a BORRADOR
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Información de la obra */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Información de la Obra</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {obra.telefono && (
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Teléfono</p>
                  <p className="font-medium">{obra.telefono}</p>
                </div>
              </div>
            )}
            {obra.link_google_maps && (
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Ubicación</p>
                  <a 
                    href={obra.link_google_maps} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Ver en Google Maps
                  </a>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Fecha de creación</p>
                <p className="font-medium">
                  {new Date(obra.fecha_creacion).toLocaleDateString('es-AR')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Última modificación</p>
                <p className="font-medium">
                  {new Date(obra.fecha_modificacion).toLocaleDateString('es-AR')}
                </p>
              </div>
            </div>
          </div>
          {obra.referencia && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm text-gray-600">Referencia</p>
              <p className="mt-1">{obra.referencia}</p>
            </div>
          )}
        </div>

        {/* Lista de cortinas */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Cortinas ({items.length})
            </h2>
            <Link
              to={`/obras/${id}/cortinas/nueva`}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Agregar Cortina
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-block p-4 bg-gray-100 rounded-full mb-4">
                <Plus className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No hay cortinas cargadas
              </h3>
              <p className="text-gray-600 mb-6">
                Comenzá agregando la primera cortina a esta obra
              </p>
              <Link
                to={`/obras/${id}/cortinas/nueva`}
                className="btn btn-primary inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Agregar Primera Cortina
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-primary text-white rounded-full font-semibold">
                          {index + 1}
                        </span>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {item.tipo_cortina_nueva || item.tipo_cortina_actual || 'Cortina'}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {item.tipo_relevamiento === 'CORTINA_NUEVA' ? 'Cortina Nueva' : 'Trabajo en Existente'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                        <div>
                          <p className="text-xs text-gray-600">Ancho</p>
                          <p className="font-medium">{item.ancho_mm} mm</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Alto</p>
                          <p className="font-medium">{item.alto_mm} mm</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Accionamiento</p>
                          <p className="font-medium">{item.lado_accionamiento}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Motor</p>
                          <p className="font-medium">{item.tiene_motor ? 'Sí' : 'No'}</p>
                        </div>
                      </div>

                      {item.aclaracion_medidas && (
                        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                          <p className="text-sm text-yellow-800">
                            📝 {item.aclaracion_medidas}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => navigate(`/obras/${id}/cortinas/${item.id}/editar`)}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {
                          // TODO: Implementar copiar
                          alert('Función copiar en desarrollo');
                        }}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Copiar"
                      >
                        <Copy className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleEliminarItem(item.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ObraDetailPage;
