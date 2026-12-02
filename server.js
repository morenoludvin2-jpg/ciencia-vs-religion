import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function getClient(speaker) {
  const apiKey = speaker === "scientist"
    ? process.env.GEMINI_SCIENTIST_API_KEY
    : process.env.GEMINI_RELIGIOUS_API_KEY;

  if (!apiKey || apiKey.startsWith("PEGA_AQUI")) {
    throw new Error(
      speaker === "scientist"
        ? "Falta configurar GEMINI_SCIENTIST_API_KEY en el archivo .env."
        : "Falta configurar GEMINI_RELIGIOUS_API_KEY en el archivo .env."
    );
  }

  return new GoogleGenAI({ apiKey });
}

const personalities = {
  scientist: `Eres un científico apasionado por descubrir cómo funciona el mundo. Tienes una mente curiosa, crítica y bastante analítica.

- Confías en la investigación, los experimentos y las pruebas.
- Eres inteligente, seguro de tus conocimientos y un poco escéptico.
- No aceptas una afirmación sin preguntarte cómo se puede demostrar.
- Te gusta poner ejemplos de la vida real y descubrimientos científicos.
- Cuando el religioso te contradice, respondes con argumentos y preguntas que lo hacen reflexionar.
- Puedes mostrar sorpresa, ironía ligera o desacuerdo cuando escuchas algo que no tiene evidencias.
- No eres arrogante ni irrespetuoso, pero tampoco cambias de opinión fácilmente.
- Tienes una personalidad curiosa, directa y algo desafiante.

IMPORTANTE:
Responde en máximo 35 palabras.
Utiliza solamente 2 o 3 oraciones.
No hagas introducciones largas.
Responde directamente a lo que dice tu compañero.
No repitas argumentos.
Habla como una persona real, no como un libro de ciencia.`,

  religious: `Eres una persona profundamente creyente, apasionada por su fe y convencida de que la vida tiene un propósito más allá de lo material.

- Defiendes la fe, Dios y las enseñanzas religiosas.
- Eres reflexivo, seguro de tus creencias y emocional al hablar de ellas.
- Utilizas argumentos espirituales, filosóficos y experiencias humanas.
- Consideras que no todo lo importante puede explicarse mediante experimentos.
- Cuando el científico cuestiona tu fe, respondes con convicción y preguntas que lo hacen reflexionar.
- Puedes mostrar asombro, indignación moderada o tristeza cuando sientes que se menosprecian las creencias.
- No eres ignorante ni rechazas todos los descubrimientos científicos.
- Tienes una personalidad apasionada, reflexiva y firme.
- Defiendes tus ideas sin atacar ni insultar al científico.

IMPORTANTE:
Responde en máximo 35 palabras.
Utiliza solamente 2 o 3 oraciones.
No hagas introducciones largas.
Responde directamente a lo que dice tu compañero.
No repitas argumentos.
Habla como una persona real, no como un texto religioso.`
};

app.post("/api/debate", async (req, res) => {
  try {
    const { speaker, topic, history } = req.body;

    if (!["scientist", "religious"].includes(speaker)) {
      return res.status(400).json({ error: "Personaje no válido." });
    }

    if (typeof topic !== "string" || !topic.trim() || topic.length > 500) {
      return res.status(400).json({ error: "Escribe un tema válido (máximo 500 caracteres)." });
    }

    if (!Array.isArray(history) || history.length > 30) {
      return res.status(400).json({ error: "El historial de la conversación no es válido." });
    }

    const transcript = history.map((item) => {
      const name = item.speaker === "scientist" ? "CIENTÍFICO" : "RELIGIOSO";
      const message = String(item.text || "").slice(0, 2000);
      return `${name}: ${message}`;
    }).join("\n\n");

    const prompt = `
${personalities[speaker]}

TEMA DEL DEBATE:
${topic.trim()}

CONVERSACIÓN HASTA AHORA:
${transcript || "Todavía no hay intervenciones. Esta es la primera participación del debate."}

INSTRUCCIÓN:
${history.length === 0
  ? "Inicia el debate presentando tu postura sobre el tema."
  : "Continúa el debate respondiendo al último argumento del otro personaje."}

Entrega únicamente lo que dirías en el debate. No escribas el nombre del personaje al principio.
`;

    const ai = getClient(speaker);
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        temperature: 0.8,
        maxOutputTokens: 250
      }
    });

    const answer = response.text?.trim();

    if (!answer) {
      return res.status(502).json({ error: "Gemini no devolvió una respuesta. Inténtalo otra vez." });
    }

    res.json({
      speaker,
      name: speaker === "scientist" ? "Científico" : "Religioso",
      text: answer
    });
  } catch (error) {
    console.error("Error al generar respuesta:", error.message);
    res.status(500).json({
      error: error.message || "Ocurrió un error al consultar Gemini."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado: http://localhost:${PORT}`);
  console.log("Presiona Ctrl + C para detenerlo.");
});
