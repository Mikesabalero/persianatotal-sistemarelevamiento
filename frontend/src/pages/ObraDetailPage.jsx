import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { obrasService, itemsService } from '../services';
import ConfirmDialog from '../components/ConfirmDialog';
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
  AlertCircle,
  Ruler,
  Settings,
  Zap,
  FileText
} from 'lucide-react';

const ObraDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [obra, setObra] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    itemId: null,
    itemName: ''
  });

  useEffect(() => {
    cargarObra();
  }, [id]);

  const cargarObra = async () => {
    try {
      setLoading(true);
      const response = await obrasService.getById(id);
      setObra(response.data);
      setItems(response.data.items || []);
    } catch (err) {
      setError('Error cargando la obra');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarItem = async (itemId, itemName) => {
    setConfirmDialog({
      isOpen: true,
      itemId,
      itemName
    });
  };

  const confirmarEliminacion = async () => {
    try {
      await itemsService.delete(confirmDialog.itemId);
      setItems(items.filter(i => i.id !== confirmDialog.itemId));
      setConfirmDialog({ isOpen: false, itemId: null, itemName: '' });
    } catch (err) {
      setError('Error eliminando la cortina');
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
                  className="border-2 rounded-xl p-6 hover:shadow-lg transition-all hover:border-primary"
                >
                  {/* Header de la cortina */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-md">
                          {index + 1}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {item.tipo_cortina_nueva || item.tipo_cortina_actual || 'Cortina'}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                            item.tipo_relevamiento === 'CORTINA_NUEVA' 
                              ? 'bg-green-100 text-green-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {item.tipo_relevamiento === 'CORTINA_NUEVA' ? '✨ Cortina Nueva' : '🔧 Trabajo en Existente'}
                          </span>
                          {item.tiene_motor && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                              <Zap className="w-3 h-3 mr-1" />
                              Motorizada
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Botones de acción */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/obras/${id}/cortinas/${item.id}/editar`)}
                        className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-blue-200"
                        title="Editar cortina"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {
                          alert('Función copiar en desarrollo');
                        }}
                        className="p-2.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                        title="Duplicar cortina"
                      >
                        <Copy className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleEliminarItem(
                          item.id, 
                          item.tipo_cortina_nueva || item.tipo_cortina_actual || 'Cortina'
                        )}
                        className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
                        title="Eliminar cortina"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Información principal */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Ruler className="w-4 h-4 text-primary" />
                        <p className="text-xs font-medium text-gray-600 uppercase">Ancho</p>
                      </div>
                      <p className="text-lg font-bold text-gray-900">{item.ancho_mm} mm</p>
                      <p className="text-xs text-gray-500">{(item.ancho_mm / 1000).toFixed(2)} m</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Ruler className="w-4 h-4 text-primary" />
                        <p className="text-xs font-medium text-gray-600 uppercase">Alto</p>
                      </div>
                      <p className="text-lg font-bold text-gray-900">{item.alto_mm} mm</p>
                      <p className="text-xs text-gray-500">{(item.alto_mm / 1000).toFixed(2)} m</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Settings className="w-4 h-4 text-primary" />
                        <p className="text-xs font-medium text-gray-600 uppercase">Lado</p>
                      </div>
                      <p className="text-lg font-bold text-gray-900 capitalize">
                        {item.lado_accionamiento?.toLowerCase() || 'Derecha'}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Zap className="w-4 h-4 text-primary" />
                        <p className="text-xs font-medium text-gray-600 uppercase">Motor</p>
                      </div>
                      <p className="text-lg font-bold text-gray-900">
                        {item.tiene_motor ? 'Sí' : 'Manual'}
                      </p>
                      {item.motor_nombre && (
                        <p className="text-xs text-gray-500 truncate">{item.motor_nombre}</p>
                      )}
                    </div>
                  </div>

                  {/* Materiales */}
                  {(item.guia_nombre || item.eje_nombre) && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Settings className="w-4 h-4 text-blue-700" />
                        <p className="text-sm font-semibold text-blue-900">Materiales</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        {item.guia_nombre && (
                          <div>
                            <span className="text-blue-700 font-medium">Guía:</span>
                            <span className="text-blue-900 ml-2">{item.guia_nombre}</span>
                          </div>
                        )}
                        {item.eje_nombre && (
                          <div>
                            <span className="text-blue-700 font-medium">Eje:</span>
                            <span className="text-blue-900 ml-2">{item.eje_nombre}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Aclaración de medidas */}
                  {item.aclaracion_medidas && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                      <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-yellow-700 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-yellow-900 mb-1">Aclaración de medidas:</p>
                          <p className="text-sm text-yellow-800">{item.aclaracion_medidas}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Observaciones */}
                  {item.observaciones_texto && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <FileText className="w-4 h-4 text-gray-700 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-900 mb-1">Observaciones:</p>
                          <p className="text-sm text-gray-700 whitespace-pre-line">{item.observaciones_texto}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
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

      {/* Modal de confirmación */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, itemId: null, itemName: '' })}
        onConfirm={confirmarEliminacion}
        title="Eliminar Cortina"
        message={`¿Estás seguro de que deseas eliminar "${confirmDialog.itemName}"? Esta acción no se puede deshacer.`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        type="danger"
      />
    </div>
  );
};

export default ObraDetailPage;
