import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { itemsService } from '../services';
import { 
  ArrowLeft, 
  Save,
  ChevronRight,
  ChevronLeft,
  Home,
  Ruler,
  Settings,
  Image as ImageIcon,
  FileText
} from 'lucide-react';

const PASOS = [
  { id: 1, nombre: 'Tipo', icono: Home, descripcion: 'Tipo de relevamiento' },
  { id: 2, nombre: 'Medidas', icono: Ruler, descripcion: 'Dimensiones' },
  { id: 3, nombre: 'Accionamiento', icono: Settings, descripcion: 'Sistema' },
  { id: 4, nombre: 'Materiales', icono: FileText, descripcion: 'Componentes' },
  { id: 5, nombre: 'Observaciones', icono: FileText, descripcion: 'Notas' }
];

const CortinaFormPage = () => {
  const { id: obraId, itemId } = useParams();
  const navigate = useNavigate();
  
  const [pasoActual, setPasoActual] = useState(1);
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  
  const modoEdicion = !!itemId;

  // Datos del formulario
  const [formData, setFormData] = useState({
    tipo_relevamiento: 'CORTINA_NUEVA', // CORTINA_NUEVA o TRABAJO_EXISTENTE
    
    // Medidas
    ancho_mm: '',
    alto_mm: '',
    aclaracion_medidas: '',
    
    // Accionamiento
    accionamiento: 'MANUAL', // MANUAL, MOTORIZADO, DOMOTIZADO
    
    // Motor (si aplica)
    tiene_motor: false,
    motor_id: '',
    motor_nombre: '',
    
    // Materiales
    guia_id: '',
    guia_nombre: '',
    eje_id: '',
    eje_nombre: '',
    
    // Para cortina nueva
    categoria: '',
    tipo_cortina: '',
    familia_tecnica: '',
    
    // Observaciones
    observaciones: ''
  });

  // Cargar datos si es modo edición
  useEffect(() => {
    if (modoEdicion) {
      cargarDatosCortina();
    }
  }, [itemId]);

  const cargarDatosCortina = async () => {
    try {
      setCargando(true);
      setError('');
      
      const response = await itemsService.getById(itemId);
      const item = response.data;
      
      // Pre-cargar datos en el formulario
      setFormData({
        tipo_relevamiento: item.tipo_relevamiento || 'CORTINA_NUEVA',
        ancho_mm: item.ancho_mm || '',
        alto_mm: item.alto_mm || '',
        aclaracion_medidas: item.aclaracion_medidas || '',
        accionamiento: item.tiene_motor ? 'MOTORIZADO' : 'MANUAL',
        tiene_motor: item.tiene_motor || false,
        motor_id: item.motor_id || '',
        motor_nombre: item.motor_nombre || '',
        guia_id: item.guia_id || '',
        guia_nombre: item.guia_nombre || '',
        eje_id: item.eje_id || '',
        eje_nombre: item.eje_nombre || '',
        categoria: item.categoria || '',
        tipo_cortina: item.tipo_cortina_nueva || '',
        familia_tecnica: item.familia_tecnica || '',
        observaciones: item.observaciones_texto || ''
      });
    } catch (err) {
      console.error('Error cargando cortina:', err);
      setError('Error cargando los datos de la cortina');
    } finally {
      setCargando(false);
    }
  };

  const handleInputChange = (campo, valor) => {
    setFormData(prev => ({
      ...prev,
      [campo]: valor
    }));
  };

  const siguientePaso = () => {
    if (validarPasoActual()) {
      if (pasoActual < PASOS.length) {
        setPasoActual(pasoActual + 1);
        window.scrollTo(0, 0);
      }
    }
  };

  const pasoAnterior = () => {
    if (pasoActual > 1) {
      setPasoActual(pasoActual - 1);
      window.scrollTo(0, 0);
    }
  };

  const validarPasoActual = () => {
    setError('');
    
    switch (pasoActual) {
      case 1: // Tipo
        return true; // Siempre válido
        
      case 2: // Medidas
        if (!formData.ancho_mm || !formData.alto_mm) {
          setError('Ancho y alto son obligatorios');
          return false;
        }
        if (formData.ancho_mm < 100 || formData.ancho_mm > 10000) {
          setError('El ancho debe estar entre 100mm y 10000mm');
          return false;
        }
        if (formData.alto_mm < 100 || formData.alto_mm > 10000) {
          setError('El alto debe estar entre 100mm y 10000mm');
          return false;
        }
        return true;
        
      case 3: // Accionamiento
        return true;
        
      case 4: // Materiales
        return true; // Por ahora opcional
        
      case 5: // Observaciones
        return true;
        
      default:
        return true;
    }
  };

  const handleGuardar = async () => {
    if (!validarPasoActual()) return;

    try {
      setGuardando(true);
      setError('');

      // Preparar datos para enviar
      const dataToSend = {
        tipo_relevamiento: formData.tipo_relevamiento,
        modo: 'COMPLETO',
        ancho_mm: parseInt(formData.ancho_mm),
        alto_mm: parseInt(formData.alto_mm),
        aclaracion_medidas: formData.aclaracion_medidas || null,
        lado_accionamiento: 'DERECHA', // Por defecto
        tiene_motor: formData.accionamiento === 'MOTORIZADO' || formData.accionamiento === 'DOMOTIZADO',
        motor_id: formData.motor_id || null,
        motor_nombre: formData.motor_nombre || null,
        guia_id: formData.guia_id || null,
        guia_nombre: formData.guia_nombre || null,
        eje_id: formData.eje_id || null,
        eje_nombre: formData.eje_nombre || null,
        observaciones_texto: formData.observaciones || null,
        
        // Datos cortina nueva
        categoria: formData.tipo_relevamiento === 'CORTINA_NUEVA' ? 'CORTINA_ENROLLABLE' : null,
        tipo_cortina: formData.tipo_relevamiento === 'CORTINA_NUEVA' ? 'STANDARD' : null,
        familia_tecnica: formData.tipo_relevamiento === 'CORTINA_NUEVA' ? 'ESTANDAR' : null
      };

      if (modoEdicion) {
        // Actualizar cortina existente
        await itemsService.update(itemId, dataToSend);
      } else {
        // Crear nueva cortina
        await itemsService.create(obraId, dataToSend);
      }
      
      // Volver al detalle de la obra
      navigate(`/obras/${obraId}`);
    } catch (err) {
      console.error('Error guardando cortina:', err);
      setError(err.response?.data?.error || 'Error guardando la cortina');
    } finally {
      setGuardando(false);
    }
  };

  const renderPaso = () => {
    switch (pasoActual) {
      case 1: // Tipo de relevamiento
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              ¿Qué tipo de trabajo vas a realizar?
            </h3>
            
            <div className="grid grid-cols-1 gap-4">
              <button
                type="button"
                onClick={() => handleInputChange('tipo_relevamiento', 'CORTINA_NUEVA')}
                className={`p-6 border-2 rounded-lg text-left transition-all ${
                  formData.tipo_relevamiento === 'CORTINA_NUEVA'
                    ? 'border-primary bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-1 ${
                    formData.tipo_relevamiento === 'CORTINA_NUEVA'
                      ? 'border-primary bg-primary'
                      : 'border-gray-300'
                  }`}>
                    {formData.tipo_relevamiento === 'CORTINA_NUEVA' && (
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1">Cortina Nueva</h4>
                    <p className="text-sm text-gray-600">
                      Instalación completa de una cortina nueva desde cero
                    </p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleInputChange('tipo_relevamiento', 'TRABAJO_EXISTENTE')}
                className={`p-6 border-2 rounded-lg text-left transition-all ${
                  formData.tipo_relevamiento === 'TRABAJO_EXISTENTE'
                    ? 'border-primary bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-1 ${
                    formData.tipo_relevamiento === 'TRABAJO_EXISTENTE'
                      ? 'border-primary bg-primary'
                      : 'border-gray-300'
                  }`}>
                    {formData.tipo_relevamiento === 'TRABAJO_EXISTENTE' && (
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1">Trabajo en Cortina Existente</h4>
                    <p className="text-sm text-gray-600">
                      Reparación, modificación o upgrade de una cortina ya instalada
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        );

      case 2: // Medidas
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Medidas de la Cortina
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ancho (mm) *
              </label>
              <input
                type="number"
                value={formData.ancho_mm}
                onChange={(e) => handleInputChange('ancho_mm', e.target.value)}
                className="input"
                placeholder="Ej: 1500"
                min="100"
                max="10000"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Entre 100mm y 10000mm (10 metros)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alto (mm) *
              </label>
              <input
                type="number"
                value={formData.alto_mm}
                onChange={(e) => handleInputChange('alto_mm', e.target.value)}
                className="input"
                placeholder="Ej: 2000"
                min="100"
                max="10000"
                required
              />
              <p className="text-sm text-gray-500 mt-1">
                Entre 100mm y 10000mm (10 metros)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Aclaración de Medidas (opcional)
              </label>
              <textarea
                value={formData.aclaracion_medidas}
                onChange={(e) => handleInputChange('aclaracion_medidas', e.target.value)}
                className="input"
                rows="3"
                placeholder="Ej: Medida interior de vano, Medida exterior a pared, Ancho de tela solamente, etc."
              />
              <p className="text-sm text-gray-500 mt-1">
                Indica cómo se tomaron las medidas para evitar confusiones en fabricación
              </p>
            </div>
          </div>
        );

      case 3: // Accionamiento
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Sistema de Accionamiento
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Accionamiento
              </label>
              <select
                value={formData.accionamiento}
                onChange={(e) => handleInputChange('accionamiento', e.target.value)}
                className="input"
              >
                <option value="MANUAL">Manual (Cadena, Cinta, etc.)</option>
                <option value="MOTORIZADO">Motorizado (Con control)</option>
                <option value="DOMOTIZADO">Domotizado (Smart home)</option>
              </select>
            </div>

            {(formData.accionamiento === 'MOTORIZADO' || formData.accionamiento === 'DOMOTIZADO') && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Nota:</strong> En el siguiente paso podrás seleccionar el motor recomendado
                  según las dimensiones y tipo de cortina.
                </p>
              </div>
            )}
          </div>
        );

      case 4: // Materiales
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Materiales y Componentes
            </h3>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-yellow-800">
                Los materiales son opcionales. Podés completar esta información más tarde
                o dejarla para que se asigne en fabricación.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Guía (opcional)
              </label>
              <input
                type="text"
                value={formData.guia_nombre}
                onChange={(e) => handleInputChange('guia_nombre', e.target.value)}
                className="input"
                placeholder="Ej: Guía U40, Guía Lateral, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Eje (opcional)
              </label>
              <input
                type="text"
                value={formData.eje_nombre}
                onChange={(e) => handleInputChange('eje_nombre', e.target.value)}
                className="input"
                placeholder="Ej: Eje 50mm, Eje 70mm, etc."
              />
            </div>
          </div>
        );

      case 5: // Observaciones
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Observaciones y Notas
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observaciones (opcional)
              </label>
              <textarea
                value={formData.observaciones}
                onChange={(e) => handleInputChange('observaciones', e.target.value)}
                className="input"
                rows="6"
                placeholder="Anotá cualquier detalle importante: dificultades de instalación, preferencias del cliente, materiales especiales solicitados, etc."
              />
              <p className="text-sm text-gray-500 mt-1">
                Estas observaciones aparecerán en la ficha técnica impresa
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Mostrar estado de carga
  if (cargando) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-gray-600">Cargando datos de la cortina...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Link
              to={`/obras/${obraId}`}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {modoEdicion ? 'Editar Cortina' : 'Nueva Cortina'}
              </h1>
              <p className="text-sm text-gray-600">
                Paso {pasoActual} de {PASOS.length}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="flex gap-2">
            {PASOS.map((paso) => (
              <div
                key={paso.id}
                className={`flex-1 h-2 rounded-full ${
                  paso.id <= pasoActual ? 'bg-primary' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Paso actual */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {renderPaso()}
        </div>

        {/* Navegación */}
        <div className="flex gap-4 mt-6">
          {pasoActual > 1 && (
            <button
              type="button"
              onClick={pasoAnterior}
              className="btn btn-secondary inline-flex items-center gap-2"
            >
              <ChevronLeft className="w-5 h-5" />
              Anterior
            </button>
          )}

          <div className="flex-1"></div>

          {pasoActual < PASOS.length ? (
            <button
              type="button"
              onClick={siguientePaso}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              Siguiente
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGuardar}
              disabled={guardando}
              className="btn btn-primary inline-flex items-center gap-2"
            >
              {guardando ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  {modoEdicion ? 'Actualizando...' : 'Guardando...'}
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {modoEdicion ? 'Actualizar Cortina' : 'Guardar Cortina'}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CortinaFormPage;
