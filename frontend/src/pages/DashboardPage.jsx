import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { obrasService } from '../services';
import { Plus, FileText, Search, Filter } from 'lucide-react';

const DashboardPage = () => {
  const { user, isAdmin } = useAuth();
  const [obras, setObras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('');

  useEffect(() => {
    cargarObras();
  }, [filtroEstado]);

  const cargarObras = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filtroEstado) {
        params.estado = filtroEstado;
      }
      const response = await obrasService.getAll(params);
      setObras(response.data);
    } catch (error) {
      console.error('Error cargando obras:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Persiana Total</h1>
              <p className="text-sm text-gray-600">Hola, {user?.nombreCompleto}</p>
            </div>
            <Link
              to="/obras/nueva"
              className="btn btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Nueva Obra
            </Link>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <Filter className="w-5 h-5 text-gray-400" />
            <div className="flex gap-2">
              <button
                onClick={() => setFiltroEstado('')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filtroEstado === '' 
                    ? 'bg-primary text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Todas
              </button>
              <button
                onClick={() => setFiltroEstado('BORRADOR')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filtroEstado === 'BORRADOR' 
                    ? 'bg-primary text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Borradores
              </button>
              <button
                onClick={() => setFiltroEstado('FINAL')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filtroEstado === 'FINAL' 
                    ? 'bg-primary text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Finalizadas
              </button>
            </div>
          </div>
        </div>

        {/* Lista de obras */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-gray-600">Cargando obras...</p>
          </div>
        ) : obras.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay obras {filtroEstado ? `en estado ${filtroEstado}` : ''}
            </h3>
            <p className="text-gray-600 mb-6">
              Comenzá creando tu primera obra
            </p>
            <Link to="/obras/nueva" className="btn btn-primary inline-flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Nueva Obra
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {obras.map((obra) => (
              <Link
                key={obra.id}
                to={`/obras/${obra.id}`}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg mb-1">
                      {obra.cliente}
                    </h3>
                    <p className="text-sm text-gray-600">{obra.direccion}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      obra.estado === 'BORRADOR'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {obra.estado}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{obra.cantidad_items || 0} cortinas</span>
                  <span>{new Date(obra.fecha_creacion).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
