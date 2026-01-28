import { query, getClient } from '../db/index.js';

// Obtener obras (según permisos)
export const getObras = async (req, res) => {
  try {
    const { role, userId } = req.user;
    const { estado } = req.query;

    let queryText = `
      SELECT 
        o.*,
        (SELECT COUNT(*) FROM items WHERE obra_id = o.id) as cantidad_items
      FROM obras o
    `;

    const conditions = [];
    const values = [];
    let valueIndex = 1;

    // EMPLEADO solo ve sus obras
    if (role === 'EMPLEADO') {
      conditions.push(`o.creado_por_id = $${valueIndex}`);
      values.push(userId);
      valueIndex++;
    }

    // Filtrar por estado si se especifica
    if (estado && ['BORRADOR', 'FINAL'].includes(estado)) {
      conditions.push(`o.estado = $${valueIndex}`);
      values.push(estado);
      valueIndex++;
    }

    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }

    queryText += ' ORDER BY o.fecha_modificacion DESC';

    const result = await query(queryText, values);
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo obras:', error);
    res.status(500).json({ error: 'Error obteniendo obras' });
  }
};

// Obtener una obra por ID (con items y fotos)
export const getObraById = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener obra
    const obraResult = await query('SELECT * FROM obras WHERE id = $1', [id]);

    if (obraResult.rows.length === 0) {
      return res.status(404).json({ error: 'Obra no encontrada' });
    }

    const obra = obraResult.rows[0];

    // Obtener fotos de la obra
    const fotosObraResult = await query(
      'SELECT * FROM fotos_obra WHERE obra_id = $1 ORDER BY orden',
      [id]
    );

    // Obtener items con todos sus datos
    const itemsResult = await query(`
      SELECT 
        i.*,
        dcn.categoria, dcn.tipo_cortina, dcn.familia_tecnica,
        dte.tipo_cortina_actual, dte.material_pano_actual, dte.trabajos
      FROM items i
      LEFT JOIN datos_cortina_nueva dcn ON dcn.item_id = i.id
      LEFT JOIN datos_trabajo_existente dte ON dte.item_id = i.id
      WHERE i.obra_id = $1
      ORDER BY i.orden
    `, [id]);

    // Para cada item, obtener sus fotos y accesorios
    for (let item of itemsResult.rows) {
      // Fotos del item
      const fotosItemResult = await query(
        'SELECT * FROM fotos_item WHERE item_id = $1 ORDER BY es_principal DESC, orden',
        [item.id]
      );
      item.fotos = fotosItemResult.rows;

      // Accesorios del item
      const accesoriosResult = await query(
        'SELECT accesorio_id, accesorio_nombre FROM accesorios_item WHERE item_id = $1',
        [item.id]
      );
      item.accesorios = accesoriosResult.rows;
    }

    // Construir respuesta
    const response = {
      ...obra,
      fotos_obra: fotosObraResult.rows,
      items: itemsResult.rows
    };

    res.json(response);
  } catch (error) {
    console.error('Error obteniendo obra:', error);
    res.status(500).json({ error: 'Error obteniendo obra' });
  }
};

// Crear obra
export const createObra = async (req, res) => {
  try {
    const { userId, nombreCompleto } = req.user;
    const {
      cliente,
      direccion,
      telefono,
      referencia,
      latitud,
      longitud,
      link_google_maps
    } = req.body;

    // Validar campos obligatorios
    if (!cliente || !direccion) {
      return res.status(400).json({ error: 'Cliente y dirección son obligatorios' });
    }

    if (cliente.length < 2) {
      return res.status(400).json({ error: 'El cliente debe tener al menos 2 caracteres' });
    }

    if (direccion.length < 5) {
      return res.status(400).json({ error: 'La dirección debe tener al menos 5 caracteres' });
    }

    const result = await query(
      `INSERT INTO obras (
        cliente, direccion, telefono, referencia, 
        latitud, longitud, link_google_maps,
        creado_por_id, creado_por_nombre
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [
        cliente,
        direccion,
        telefono,
        referencia,
        latitud,
        longitud,
        link_google_maps,
        userId,
        nombreCompleto
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creando obra:', error);
    res.status(500).json({ error: 'Error creando obra' });
  }
};

// Actualizar obra
export const updateObra = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, nombreCompleto } = req.user;
    const {
      cliente,
      direccion,
      telefono,
      referencia,
      latitud,
      longitud,
      link_google_maps
    } = req.body;

    // Construir query dinámicamente
    const updates = ['fecha_modificacion = NOW()', 'modificado_por_id = $1', 'modificado_por_nombre = $2'];
    const values = [userId, nombreCompleto];
    let valueIndex = 3;

    if (cliente !== undefined) {
      if (cliente.length < 2) {
        return res.status(400).json({ error: 'El cliente debe tener al menos 2 caracteres' });
      }
      updates.push(`cliente = $${valueIndex}`);
      values.push(cliente);
      valueIndex++;
    }

    if (direccion !== undefined) {
      if (direccion.length < 5) {
        return res.status(400).json({ error: 'La dirección debe tener al menos 5 caracteres' });
      }
      updates.push(`direccion = $${valueIndex}`);
      values.push(direccion);
      valueIndex++;
    }

    if (telefono !== undefined) {
      updates.push(`telefono = $${valueIndex}`);
      values.push(telefono);
      valueIndex++;
    }

    if (referencia !== undefined) {
      updates.push(`referencia = $${valueIndex}`);
      values.push(referencia);
      valueIndex++;
    }

    if (latitud !== undefined) {
      updates.push(`latitud = $${valueIndex}`);
      values.push(latitud);
      valueIndex++;
    }

    if (longitud !== undefined) {
      updates.push(`longitud = $${valueIndex}`);
      values.push(longitud);
      valueIndex++;
    }

    if (link_google_maps !== undefined) {
      updates.push(`link_google_maps = $${valueIndex}`);
      values.push(link_google_maps);
      valueIndex++;
    }

    values.push(id);

    const result = await query(
      `UPDATE obras 
       SET ${updates.join(', ')}
       WHERE id = $${valueIndex}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Obra no encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error actualizando obra:', error);
    res.status(500).json({ error: 'Error actualizando obra' });
  }
};

// Cambiar estado de obra (BORRADOR <-> FINAL)
export const cambiarEstadoObra = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, nombreCompleto } = req.user;
    const { estado } = req.body;

    if (!estado || !['BORRADOR', 'FINAL'].includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }

    // Si va a marcar como FINAL, validar que tenga al menos un item
    if (estado === 'FINAL') {
      const itemsResult = await query(
        'SELECT COUNT(*) as count FROM items WHERE obra_id = $1',
        [id]
      );

      if (itemsResult.rows[0].count === '0') {
        return res.status(400).json({ error: 'La obra debe tener al menos una cortina' });
      }
    }

    const result = await query(
      `UPDATE obras 
       SET estado = $1, 
           fecha_modificacion = NOW(),
           modificado_por_id = $2,
           modificado_por_nombre = $3
       WHERE id = $4
       RETURNING *`,
      [estado, userId, nombreCompleto, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Obra no encontrada' });
    }

    // Registrar en historial
    await query(
      `INSERT INTO historial_ediciones (obra_id, usuario_id, usuario_nombre, accion, descripcion)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, userId, nombreCompleto, 'CAMBIO_ESTADO', `Estado cambiado a ${estado}`]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error cambiando estado de obra:', error);
    res.status(500).json({ error: 'Error cambiando estado de obra' });
  }
};

// Eliminar obra
export const deleteObra = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query('DELETE FROM obras WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Obra no encontrada' });
    }

    res.json({ message: 'Obra eliminada correctamente' });
  } catch (error) {
    console.error('Error eliminando obra:', error);
    res.status(500).json({ error: 'Error eliminando obra' });
  }
};

export default {
  getObras,
  getObraById,
  createObra,
  updateObra,
  cambiarEstadoObra,
  deleteObra
};
