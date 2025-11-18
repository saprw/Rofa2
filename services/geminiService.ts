import { GoogleGenAI } from "@google/genai";
import { Winner } from '../types';

export const generateWinnerStory = async (winners: Winner[]): Promise<string> => {
  if (!process.env.API_KEY) {
    return "¡Felicidades a los ganadores! (Configura la API Key para una historia personalizada)";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const sortedWinners = [...winners].sort((a, b) => a.position - b.position);
    const winnersText = sortedWinners.map(w => 
      `${w.position}º Lugar: ${w.ticket.ownerName} (Ticket #${w.ticket.number})`
    ).join('\n');

    const prompt = `
      Actúa como un presentador de televisión carismático y entusiasta en una rifa de beneficencia.
      
      Escribe un breve párrafo (máximo 100 palabras) anunciando y celebrando a los siguientes ganadores de la "Gran Rifa2":
      ${winnersText}
      
      Hazlo emocionante, divertido y usa emojis. Menciona que los premios son increíbles pero misteriosos.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "¡Error generando la historia!";
  } catch (error) {
    console.error("Error generating story:", error);
    return "¡Increíble sorteo! Felicidades a todos los ganadores por su gran suerte hoy.";
  }
};