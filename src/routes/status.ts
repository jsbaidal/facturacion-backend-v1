import { Router, Request, Response } from 'express';
import { supabase } from '../supabase';

const router = Router();

/**
 * GET /status
 * Verifica el estado del servidor y la conexión a Supabase.
 * La BD se considera "conectada" si Supabase responde (aunque la tabla no exista).
 * Solo se marca "sin conexión" si hay un error de red/autenticación.
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    // Intentamos leer una tabla; si Supabase responde (con o sin datos) la BD está activa
    const { error } = await supabase
      .from('facturas')
      .select('id')
      .limit(1);

    // Errores de red o autenticación tienen código PGRST o mensaje de fetch
    const esErrorDeRed =
      error &&
      (error.message.toLowerCase().includes('fetch') ||
        error.message.toLowerCase().includes('network') ||
        error.message.toLowerCase().includes('unauthorized') ||
        (error as any).code === 'PGRST301');

    if (esErrorDeRed) {
      return res.status(503).json({
        status: 'error',
        servidor: 'ok',
        base_de_datos: 'sin conexión',
        detalle: error!.message,
        timestamp: new Date().toISOString(),
      });
    }

    // Supabase respondió (tabla puede no existir aún, pero la BD está activa)
    return res.status(200).json({
      status: 'ok',
      servidor: 'ok',
      base_de_datos: 'conectada',
      supabase_url: process.env.SUPABASE_URL,
      nota: error ? `BD activa (${error.message})` : 'BD activa',
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const mensaje = err instanceof Error ? err.message : 'Error desconocido';
    return res.status(500).json({
      status: 'error',
      servidor: 'ok',
      base_de_datos: 'sin conexión',
      detalle: mensaje,
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
