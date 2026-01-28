import { query, getClient } from '../db/index.js';

// Obtener items de una obra
export const getItemsByObra = async (req, res) => {
  try {
    const { obra_id } = req.params;

    const result = await query(`
      SELECT 
        i.*,
        dcn.categoria, dcn.tipo_cortina as tipo_cortina_nueva, dcn.familia_tecnica,
        dte.tipo_cortina_actual, dte.material_pano_actual, dte.trabajos
      FROM items i
      LEFT JOIN datos_cortina_nueva dcn ON dcn.item_id = i.id
      LEFT JOIN datos_trabajo_existente dte ON dte.item_id = i.id
      WHERE i.obra_id = ?
      ORDER BY i.orden
    `, [obra_id]);

    // Para cada item, obtener fotos y accesorios
    for (let item of result.rows) {
      // Fotos
      const fotosResult = await query(
        'SELECT * FROM fotos_item WHERE item_id = ? ORDER BY es_principal DESC, orden',
        [item.id]
      );
      item.fotos = fotosResult.rows;

      // Accesorios
      const accesoriosResult = await query(
        'SELECT accesorio_id, accesorio_nombre FROM accesorios_item WHERE item_id = ?',
        [item.id]
      );
      item.accesorios = accesoriosResult.rows;
    }

    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo items:', error);
    res.status(500).json({ error: 'Error obteniendo items' });
  }
};

// Obtener un item por ID
export const getItemById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(`
      SELECT 
        i.*,
        dcn.categoria, dcn.tipo_cortina as tipo_cortina_nueva, dcn.familia_tecnica,
        dte.tipo_cortina_actual, dte.material_pano_actual, dte.trabajos,
        dte.tiene_motor_actual, dte.antiguedad, dte.fabricante, dte.estado_funcionamiento
      FROM items i
      LEFT JOIN datos_cortina_nueva dcn ON dcn.item_id = i.id
      LEFT JOIN datos_trabajo_existente dte ON dte.item_id = i.id
      WHERE i.id = ?
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item no encontrado' });
    }

    const item = result.rows[0];

    // Obtener fotos
    const fotosResult = await query(
      'SELECT * FROM fotos_item WHERE item_id = ? ORDER BY es_principal DESC, orden',
      [id]
    );
    item.fotos = fotosResult.rows;

    // Obtener accesorios
    const accesoriosResult = await query(
      'SELECT accesorio_id, accesorio_nombre FROM accesorios_item WHERE item_id = ?',
      [id]
    );
    item.accesorios = accesoriosResult.rows;

    res.json(item);
  } catch (error) {
    console.error('Error obteniendo item:', error);
    res.status(500).json({ error: 'Error obteniendo item' });
  }
};

// Crear item (cortina)
export const createItem = async (req, res) => {
  try {
    const { obra_id } = req.params;
    const {
      tipo_relevamiento,
      modo,
      ancho_mm,
      alto_mm,
      aclaracion_medidas,
      lado_accionamiento,
      tiene_motor,
      motor_id,
      motor_nombre,
      comando_id,
      comando_nombre,
      lado_motor,
      peso_calculado_kg,
      guia_id,
      guia_nombre,
      eje_id,
      eje_nombre,
      observaciones_texto,
      // Datos cortina nueva
      categoria,
      tipo_cortina,
      familia_tecnica,
      // Datos trabajo existente
      tipo_cortina_actual,
      material_pano_actual,
      tiene_motor_actual,
      antiguedad,
      fabricante,
      estado_funcionamiento,
      trabajos,
      trabajos_otros_descripcion,
      // Accesorios
      accesorios = []
    } = req.body;

    // Validaciones mínimas
    if (!tipo_relevamiento || !['CORTINA_NUEVA', 'TRABAJO_EXISTENTE'].includes(tipo_relevamiento)) {
      return res.status(400).json({ error: 'Tipo de relevamiento inválido' });
    }

    if (!ancho_mm || !alto_mm) {
      return res.status(400).json({ error: 'Medidas son obligatorias' });
    }

    // Valores por defecto
    const modoFinal = modo || 'COMPLETO';
    const ladoAccionamiento = lado_accionamiento || 'DERECHA';

    // Obtener el siguiente orden
    const ordenResult = await query(
      'SELECT COALESCE(MAX(orden), 0) + 1 as next_orden FROM items WHERE obra_id = ?',
      [obra_id]
    );
    const orden = ordenResult.rows[0].next_orden;

    // Insertar item
    const itemResult = await query(`
      INSERT INTO items (
        obra_id, tipo_relevamiento, modo, orden,
        ancho_mm, alto_mm, aclaracion_medidas,
        lado_accionamiento, tiene_motor,
        motor_id, motor_nombre, comando_id, comando_nombre,
        lado_motor, peso_calculado_kg,
        guia_id, guia_nombre, eje_id, eje_nombre,
        observaciones_texto
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      obra_id, tipo_relevamiento, modoFinal, orden,
      ancho_mm, alto_mm, aclaracion_medidas || null,
      ladoAccionamiento, tiene_motor ? 1 : 0,
      motor_id || null, motor_nombre || null, comando_id || null, comando_nombre || null,
      lado_motor || null, peso_calculado_kg || null,
      guia_id || null, guia_nombre || null, eje_id || null, eje_nombre || null,
      observaciones_texto || null
    ]);

    // Obtener el ID del item insertado
    const itemId = itemResult.rows[0]?.id;
    if (!itemId) {
      throw new Error('No se pudo obtener el ID del item insertado');
    }

    // Insertar datos específicos según tipo
    if (tipo_relevamiento === 'CORTINA_NUEVA') {
      await query(`
        INSERT INTO datos_cortina_nueva (item_id, categoria, tipo_cortina, familia_tecnica)
        VALUES (?, ?, ?, ?)
      `, [
        itemId, 
        categoria || 'CORTINA_ENROLLABLE', 
        tipo_cortina || 'STANDARD', 
        familia_tecnica || 'ESTANDAR'
      ]);
    } else {
      await query(`
        INSERT INTO datos_trabajo_existente (
          item_id, tipo_cortina_actual, material_pano_actual,
          tiene_motor_actual, antiguedad, fabricante, estado_funcionamiento,
          trabajos, trabajos_otros_descripcion, familia_tecnica
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        itemId, 
        tipo_cortina_actual || null, 
        material_pano_actual || null,
        tiene_motor_actual || 0, 
        antiguedad || null, 
        fabricante || null, 
        estado_funcionamiento || null,
        trabajos ? JSON.stringify(trabajos) : null, 
        trabajos_otros_descripcion || null, 
        familia_tecnica || null
      ]);
    }

    // Insertar accesorios
    for (const accesorio of accesorios) {
      await query(`
        INSERT INTO accesorios_item (item_id, accesorio_id, accesorio_nombre)
        VALUES (?, ?, ?)
      `, [itemId, accesorio.id, accesorio.nombre]);
    }

    // Actualizar fecha de modificación de la obra
    await query(
      'UPDATE obras SET fecha_modificacion = datetime("now") WHERE id = ?',
      [obra_id]
    );

    // Obtener el item completo
    const finalResult = await query('SELECT * FROM items WHERE id = ?', [itemId]);
    res.status(201).json(finalResult.rows[0]);
  } catch (error) {
    console.error('Error creando item:', error);
    res.status(500).json({ error: 'Error creando item' });
  }
};

// Actualizar item
export const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Construir query dinámicamente
    const fields = [];
    const values = [];

    const allowedFields = [
      'ancho_mm', 'alto_mm', 'aclaracion_medidas', 'lado_accionamiento',
      'tiene_motor', 'motor_id', 'motor_nombre', 'comando_id', 'comando_nombre',
      'lado_motor', 'peso_calculado_kg', 'guia_id', 'guia_nombre',
      'eje_id', 'eje_nombre', 'observaciones_texto'
    ];

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(updates[field]);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    fields.push('fecha_modificacion = datetime("now")');
    values.push(id);

    await query(
      `UPDATE items SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    // Actualizar accesorios si vienen
    if (updates.accesorios) {
      // Eliminar accesorios actuales
      await query('DELETE FROM accesorios_item WHERE item_id = ?', [id]);
      
      // Insertar nuevos accesorios
      for (const accesorio of updates.accesorios) {
        await query(`
          INSERT INTO accesorios_item (item_id, accesorio_id, accesorio_nombre)
          VALUES (?, ?, ?)
        `, [id, accesorio.id, accesorio.nombre]);
      }
    }

    // Obtener item actualizado
    const result = await query('SELECT * FROM items WHERE id = ?', [id]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error actualizando item:', error);
    res.status(500).json({ error: 'Error actualizando item' });
  }
};

// Eliminar item
export const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query('DELETE FROM items WHERE id = ?', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Item no encontrado' });
    }

    res.json({ message: 'Item eliminado correctamente' });
  } catch (error) {
    console.error('Error eliminando item:', error);
    res.status(500).json({ error: 'Error eliminando item' });
  }
};

// Copiar item (pre-cargar datos de otro item)
export const copiarItem = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener item original
    const result = await query(`
      SELECT 
        i.*,
        dcn.categoria, dcn.tipo_cortina, dcn.familia_tecnica,
        dte.tipo_cortina_actual, dte.material_pano_actual, dte.trabajos,
        dte.tiene_motor_actual, dte.antiguedad, dte.fabricante, dte.estado_funcionamiento
      FROM items i
      LEFT JOIN datos_cortina_nueva dcn ON dcn.item_id = i.id
      LEFT JOIN datos_trabajo_existente dte ON dte.item_id = i.id
      WHERE i.id = ?
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item no encontrado' });
    }

    const item = result.rows[0];

    // Obtener accesorios
    const accesoriosResult = await query(
      'SELECT accesorio_id, accesorio_nombre FROM accesorios_item WHERE item_id = ?',
      [id]
    );

    // Devolver datos pre-cargados (sin medidas ni fotos)
    const datosParaCopiar = {
      tipo_relevamiento: item.tipo_relevamiento,
      modo: item.modo,
      // NO incluir ancho_mm y alto_mm
      lado_accionamiento: item.lado_accionamiento,
      tiene_motor: item.tiene_motor,
      motor_id: item.motor_id,
      motor_nombre: item.motor_nombre,
      comando_id: item.comando_id,
      comando_nombre: item.comando_nombre,
      lado_motor: item.lado_motor,
      guia_id: item.guia_id,
      guia_nombre: item.guia_nombre,
      eje_id: item.eje_id,
      eje_nombre: item.eje_nombre,
      observaciones_texto: item.observaciones_texto,
      accesorios: accesoriosResult.rows,
      // Datos específicos
      categoria: item.categoria,
      tipo_cortina: item.tipo_cortina || item.tipo_cortina_actual,
      familia_tecnica: item.familia_tecnica
    };

    res.json(datosParaCopiar);
  } catch (error) {
    console.error('Error copiando item:', error);
    res.status(500).json({ error: 'Error copiando item' });
  }
};

export default {
  getItemsByObra,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  copiarItem
};
