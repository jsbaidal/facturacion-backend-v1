import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import statusRouter from './routes/status';

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 3001;

// ── Middlewares ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Rutas ────────────────────────────────────────────────────
app.use('/status', statusRouter);

// Ruta raíz informativa
app.get('/', (_req, res) => {
  res.json({
    proyecto: 'facturacion-backend',
    version: '1.0.0',
    endpoints: [
      { metodo: 'GET', ruta: '/status', descripcion: 'Estado del servidor y BD' },
    ],
  });
});

// ── Inicio ───────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});

export default app;
