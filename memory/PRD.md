# Guía del Peregrino - PRD

App móvil Expo (Android/iOS) basada en el libro "La Guía del Peregrino 2014" para acompañar la vida espiritual del cursillista (Piedad-Estudio-Acción).

## MVP Implementado

### Navegación (Bottom Tabs)
- **Inicio**: Dashboard con oración del día (mañana/tarde/noche según hora), evangelio del día (API + fallback), acceso rápido a Rosario/Vía Crucis/Examen/Tripié.
- **Oraciones**: Catálogo categorizado (Mañana, Noche, Básicas, Eucaristía, Gracias). Cada oración con audio TTS (OpenAI), favoritos, marcar completada, tamaño de fuente ajustable.
- **Devociones**: Santo Rosario, Vía Crucis, Felicitación Sabatina, Visita al Santísimo, Examen de Conciencia, Hora Apostólica.
- **Tripié 🔒**: Sección privada (auth local) — Piedad/Estudio/Acción del Cuarto Día.
- **Perfil**: Modo oscuro, recordatorios, voz (M/F), tamaño fuente, borrar datos Tripié.

### Tripié del Cuarto Día (Privado)
- Registro/login local con usuario+contraseña (hash, almacenado en SecureStore del dispositivo).
- 3 secciones con checklist + textbox de reflexión:
  - **🏠 Piedad**: Ofrecimiento, Meditación, Misa, Visita al Santísimo, Otro. "¿Cómo sentí la presencia del Señor hoy?"
  - **🙏 Estudio**: Evangelio, Guía del Peregrino, Otro. "¿Qué idea nueva iluminó mi mente?"
  - **⛪ Acción**: Contacto personal, Testimonio, Reunión, Otro. "¿Qué hice hoy para fermentar mi ambiente?"
- **Hoja de Servicio**: Resumen semanal con racha (streak), gráfica de barras semanal del Tripié, porcentajes por sección.
- Datos 100% locales (AsyncStorage + SecureStore), nunca enviados a servidor.

### Devociones funcionales
- **Rosario**: Selección automática del misterio del día (Gozosos L/S, Dolorosos M/V, Gloriosos X/D, Luminosos J). Contador tap de Avemarías (0-10) con visualización de cuentas, navegación entre 5 misterios.
- **Vía Crucis**: 14 estaciones navegables con texto del P. Llanos S.J., respuesta tradicional.
- **Examen de Conciencia**: 7 pasos guiados + diario espiritual privado cifrado por día.

### Integraciones
- **OpenAI TTS** (vía Emergent LLM Key) — voces nova (femenina) / onyx (masculina) — devuelve base64 → expo-av para playback.
- **API Evangelio del día** — `publication.evangelizo.ws` con fallback curado.

## Stack
- Frontend: Expo SDK 54, expo-router, expo-av, AsyncStorage, SecureStore
- Backend: FastAPI + MongoDB, OpenAI SDK
- Almacenamiento Tripié: 100% local en dispositivo

## Próximos pasos (no en MVP)
- Módulo Misa paso a paso (Ritos iniciales → Despedida)
- Confesión con checklist contra Dios/prójimo
- Recordatorios push configurables
- Modo oscuro real (toggle implementado, falta theme switch global)
- Reflexiones diarias / retos espirituales
