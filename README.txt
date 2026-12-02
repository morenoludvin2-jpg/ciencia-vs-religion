PROYECTO: DEBATE CIENCIA VS. RELIGION

REQUISITOS
- Node.js 22 o superior.
- Dos claves API de Gemini creadas en Google AI Studio.
- Conexion a internet.

INSTALACION
1. Abre la carpeta del proyecto en Visual Studio Code.
2. Abre una terminal dentro de la carpeta.
3. Ejecuta: npm install
4. Abre el archivo .env y pega las dos claves API.
5. Guarda el archivo .env.
6. Ejecuta: npm start
7. Abre en el navegador: http://localhost:3000

COMO FUNCIONA
- Iniciar debate: genera la primera intervención del científico.
- Siguiente respuesta: alterna entre religioso y científico.
- Pausar: bloquea los siguientes turnos.
- Reanudar: permite continuar.
- Reiniciar: borra la conversación actual.

SEGURIDAD
- No compartas tu archivo .env.
- No subas .env a GitHub.
- Las claves se usan en server.js, nunca en el navegador.
- Las dos claves pueden pertenecer al mismo proyecto de Google AI Studio;
  en ese caso comparten los límites de uso del proyecto.

Si aparece un error de modelo no disponible, revisa los modelos habilitados
para tu clave en Google AI Studio y cambia GEMINI_MODEL en .env por uno
que esté disponible para tu cuenta.
