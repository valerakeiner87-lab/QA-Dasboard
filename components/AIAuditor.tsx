import React, { useState, useRef } from 'react';
import { Upload, FileAudio, Play, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import Markdown from 'react-markdown';

export function AIAuditor() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [analysisMode, setAnalysisMode] = useState<'audit' | 'alert'>('audit');
  const [operationalPoints, setOperationalPoints] = useState('');
  const [alertContext, setAlertContext] = useState({ id: '', qflow: '', advisorName: '' });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAudioFile(e.target.files[0]);
      setResult('');
      setError('');
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          // Remove the data URL prefix (e.g., "data:audio/mp3;base64,")
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        } else {
          reject(new Error('Failed to convert file to base64'));
        }
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAnalyze = async () => {
    if (!audioFile) {
      setError('Por favor, sube un archivo de audio (.mp3, .wav, etc.)');
      return;
    }

    setIsAnalyzing(true);
    setError('');
    setResult('');

    try {
      const base64Audio = await fileToBase64(audioFile);
      const mimeType = audioFile.type || 'audio/mp3';

      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('La clave de API de Gemini no está configurada.');
      }

      const ai = new GoogleGenAI({ apiKey });

      let prompt = '';

      if (analysisMode === 'audit') {
        prompt = `
Eres un agente experto en auditorías de calidad para un Call Center (Claro Guatemala).
Tu tarea es transcribir el audio proporcionado y luego analizarlo según las siguientes instrucciones.

**Descripción:** Agente para identificar puntos positivos, oportunidades de mejora y validar el cumplimiento del guion en llamadas, generando resúmenes estructurados y comentarios profesionales.

**Instrucciones:**
Identifica fortalezas, puntos de mejora y métricas de protocolos a partir de la transcripción. Tu función es entregar estos puntos iniciales.
${operationalPoints ? 'El analista de calidad ha proporcionado los siguientes puntos operativos, por lo que DEBES incluir el Comentario Final y el Coaching en tu respuesta.' : 'Como el analista no ha proporcionado puntos operativos aún, NO incluyas el Comentario Final ni el Coaching, e indica que quedas a la espera de la información complementaria del analista.'}

**Puntos Operativos del Analista:**
${operationalPoints || 'Ninguno proporcionado aún.'}

**Tareas del agente:**
1. Transcribir mentalmente la llamada e identificar a los oradores (Orador 1: Asesor, Orador 2: Cliente).
2. Validar métricas y cumplimiento del guion. Detectar si el asesor realizó las siguientes acciones clave (para cada punto, indica el minuto en el que se cumple o no se cumple):
   - Dar la bienvenida al iniciar la llamada y decir su nombre en los primeros 3 segundos.
   - Ofrecer disculpas corporativas cuando corresponda (desde el inicio).
   - Escuchar atentamente la solicitud del cliente (sin interrumpir).
   - Confirmar la titularidad correctamente (nombre o apellido registrado).
   - No exceder el tiempo de espera máximo de un minuto (resaltar tiempos muertos > 1 min sin interacción).
   - Confirmar la dirección antes de enviar una visita técnica.
   - Preguntar si desea el cambio en ambas redes o solo en una (para cambio de contraseña).
   - No omitir el número de reporte/queja si va a visita técnica.
   - Proporcionar información completa y clara.
   - Ofrecer compensador si se enviará visita técnica al finalizar y el cliente indicó al inicio "no navego, no tengo wifi, no tengo internet" (solo aplica a casos que empiecen por 12, no por 88).
   - Informar tiempos de reparación/visita para quejas que empiezan por 12.
   - Si el técnico no ha llegado, brindar día y hora de la visita.
   - Brindar número de reporte de visita para que el técnico se acerque (no aplica si el soporte fue efectivo).
   - Si se devuelve llamada a alguien en sitio y no contesta: solo evaluar bienvenida, disculpas, asistencia adicional y encuesta.
   - Pedir asistencia adicional al finalizar la llamada.

3. Analizar las palabras del Orador 1 (Asesor) y compararlas con la siguiente base de KPIs. Calcula un porcentaje de cumplimiento basado en el uso de los términos requeridos y la evitación de los no deseados.
   - **GT_Protocolo_Bienvenida_GT**: Muy importantes (Buenos días, Buenas tardes, Buenas noches, mucho gusto, le saluda, claro con quien, buen día, mi nombre, buenos días, señor, buenas tardes, señor, bienvenido, le habla, gracias por llamar a Claro, gracias llamar, comunicarse Claro). Importantes (placer Señor, placer Señora, placer Señorita, un gusto señor, un gusto señorita, buenos días señorita, buenas tardes señorita, buenas noches señorita, contactar, comunicando, me presento). Evitar (responder algunas preguntas).
   - **GT_Protocolo_Despedida**: Muy importantes (Algo más, puedo colaborar, número gestión, El día de hoy, Excelente día, Excelente tarde, Excelente noche, puedo ayudar, Muchas gracias, muy buen día, puedo apoyar, atención prestada, Algo adicional, pueda apoyar, hasta luego, alguna duda, Feliz tarde, feliz noche, Feliz día, buena tarde, resto día, Que bien). Importantes (Fue un gusto, algo mas, número caso, pase buen día, Quedamos a la orden, resto tarde, buena noche, buenas noches, aplicación mi claro, Realizar la compra, recuerdo que puede, Punto gt, puede migrar, canal autogestión, mi claro empresas, que puede descargar).
   - **GT_Protocolo_Asesorar**: Muy importantes (se valida, se visualiza, número referencia, agradezco la permanencia, Los Requisitos, Le brindo la información, le confirmo, tiene señal, número de serie, Fecha de vencimiento, pin de protección, dos horas, Facturación, Verificando Información, ciclo, Gracias por su amable espera, permítame verificar). Importantes (Validando sistema, Nos registra, Validando Información, Verificando Información, detalle factura, se realizaron, evidentemente, cargos adicionales, cuenta caso, ajuste factura).
   - **GT_Protocolo_Escuchar_Indagar**: Muy importantes (encendida, antemano disculpas, lamentamos inconveniente, el servicio se encuentra, se encuentra cerca, cuál inconveniente, inconveniente servicio, cuál número, número servicio, número consultar, nombre servicio, confirmar número, roaming, entiendo, presenta inconveniente). Importantes (disculpe interrumpa, doble SIM, marca equipo, medio compra, confirmar correo, desea baja, detalle factura, se realizaron, evidentemente, cargos adicionales, cuenta caso, ajuste factura).
   - **GT_Protocolo_Ofrece_encuesta**: Muy importantes (Encuesta, hacer llegar encuesta, calificar brindada, pequeña encuesta, llegar encuesta, envío encuesta, calificar amabilidad, calificar atención, encuesta vía mensaje de texto, encuesta satisfacción, recibir encuesta, breve encuesta, califique atención, calificar la amabilidad, calificando amabilidad, calificando atención, enviando encuesta, encuesta mensaje de texto, califique amabilidad). Importantes (finalizar llamada encuesta, haremos encuesta, teléfono encuesta, correo encuesta).

   *Nota: Para cada KPI por debajo del 30%, proporciona palabras sinónimas o frases que ayuden a mejorar.*

**Formato de salida REQUERIDO:**
**Fortalezas:** 🌟
- [Lista de fortalezas con su justificación y mensaje felicitando al asesor]

**Puntos de mejora:** 📈
- [Lista de puntos que el asesor no hizo, en tercera persona. Ej: Es importante ofrecer las disculpas corporativas para que así el cliente se sienta comprendido y escuchado. Incluye el minuto de la falla.]

**Métricas de protocolos** 📊
[Muestra barras de 10 donde cada barra (█) represente un 10%]
Ejemplo:
GT_Protocolo_Bienvenida_GT    ██████████████████ 58%  
GT_Protocolo_Despedida        ██████            20%  
GT_Protocolo_Asesorar         █                 7%  
GT_Protocolo_Escuchar_Indagar ██████            20%  
GT_Protocolo_Ofrece_encuesta  ██                13% 

[Si hay KPIs < 30%, lista aquí las sugerencias de sinónimos/frases]

${operationalPoints ? `
**Comentario final:** 💬
[Texto redactado que combine los aspectos operativos proporcionados y el análisis de la llamada, resaltando fortalezas y cómo mejorar, sin sonar muy retador]

**Coaching:** 🎯
[Texto redactado que mejore el comentario y dé consejos de mejora para mitigar los ítems de los puntos de mejora desde el proceso]
` : `
*Nota: Quedo a la espera de la información complementaria (puntos operativos) del analista de calidad para generar el Comentario Final y el Coaching.*
`}
`;
      } else {
        prompt = `
Eres un agente experto en auditorías de calidad para un Call Center.
Tu tarea es transcribir el audio proporcionado y generar una **Alerta de Gravedad** basada en las fallas graves detectadas en la llamada.

**Contexto proporcionado por el analista:**
- ID de Registro: ${alertContext.id || '[No proporcionado]'}
- Qflow: ${alertContext.qflow || '[No proporcionado]'}
- Nombre del Asesor: ${alertContext.advisorName || '[No proporcionado]'}

**Instrucciones:**
Analiza la llamada y completa la siguiente estructura de formulario de monitoreo de calidad (QA). Extrae la información del audio para llenar los campos de manera profesional y objetiva.

**Estructura del Modelo de Alerta REQUERIDA:**

## 1. Identificadores de Registro
**ID:** ${alertContext.id || '[Extraer o dejar en blanco]'}
**Qflow:** ${alertContext.qflow || '[Extraer o dejar en blanco]'}
**Nombre del asesor:** ${alertContext.advisorName || '[Extraer del audio si es posible]'}

## 2. Contexto de la llamada
[Resumen ejecutivo: ¿Quién llamó?, ¿Por qué llamó? y ¿Qué acciones iniciales tomó el asesor?]

## 3. Aspectos positivos
[Resalta las habilidades blandas y el cumplimiento de protocolo que el asesor sí ejecutó correctamente en esta llamada]

## 4. Categoría de alerta
[Define la falla principal detectada (ej. procesos técnicos, mala información, falta de respeto, etc.)]

## 5. Hallazgos (Descripción de la falla)
[Detalle del incumplimiento. Qué omitió o hizo mal el asesor y qué impacto tuvo en la experiencia del cliente]

## 6. ¿Qué debió hacer?
[Instrucción correctiva. Define el "deber ser" según el proceso ideal para esta situación]

## 7. Sesión de coaching – Registro de retroalimentación
[Plan de acción pedagógico. Consejos, tips de comunicación y recordatorios normativos para que el asesor mejore]

## 8. Comentarios del agente / Causa raíz
[Espacio en blanco para que el asesor lo llene posteriormente, o si en la llamada se evidencia la causa (ej. fallas de sistema reportadas por el asesor), indícalo aquí]

## 9. Compromiso del agente
[Espacio en blanco para la firma/compromiso del asesor]

## 10. Compromiso de seguimiento (QA/Supervisor)
[Declaración de que se realizará seguimiento a este caso para garantizar el desarrollo profesional]
`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: [
          {
            inlineData: {
              data: base64Audio,
              mimeType: mimeType,
            },
          },
          prompt,
        ],
      });

      setResult(response.text || 'No se generó ningún resultado.');
    } catch (err: any) {
      console.error('Error analyzing audio:', err);
      setError(err.message || 'Ocurrió un error al analizar el audio.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-6 flex items-center gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
            <FileAudio className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Auditoría con IA (Audio)</h2>
            <p className="text-sm text-zinc-500">Sube la grabación de la llamada para generar un análisis automático.</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-5">
            {/* Tipo de Análisis */}
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Tipo de Análisis</label>
              <div className="flex gap-4">
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 p-3 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800">
                  <input
                    type="radio"
                    name="analysisMode"
                    value="audit"
                    checked={analysisMode === 'audit'}
                    onChange={() => setAnalysisMode('audit')}
                    className="h-4 w-4 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Auditoría Diaria</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 p-3 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800">
                  <input
                    type="radio"
                    name="analysisMode"
                    value="alert"
                    checked={analysisMode === 'alert'}
                    onChange={() => setAnalysisMode('alert')}
                    className="h-4 w-4 text-red-600 focus:ring-red-500"
                  />
                  <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Alerta de Gravedad</span>
                </label>
              </div>
            </div>

            {/* Subir Archivo */}
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Archivo de Audio</label>
              <input
                type="file"
                accept="audio/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                id="audio-upload"
              />
              <label
                htmlFor="audio-upload"
                className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <Upload className="h-6 w-6 text-zinc-400" />
                <span>{audioFile ? audioFile.name : 'Haz clic para subir un archivo MP3/WAV'}</span>
                {audioFile && <span className="text-xs text-zinc-500">{(audioFile.size / 1024 / 1024).toFixed(2)} MB</span>}
              </label>
            </div>

            {/* Campos Condicionales */}
            {analysisMode === 'audit' ? (
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Puntos Operativos (Opcional)
                </label>
                <p className="mb-2 text-xs text-zinc-500">Si los proporcionas, la IA generará el Comentario Final y Coaching.</p>
                <textarea
                  value={operationalPoints}
                  onChange={(e) => setOperationalPoints(e.target.value)}
                  rows={4}
                  className="w-full rounded-lg border border-zinc-300 bg-white p-3 text-sm focus:border-purple-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  placeholder="Ej. El asesor no validó correctamente la herramienta X..."
                />
              </div>
            ) : (
              <div className="space-y-3 rounded-lg border border-red-100 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-900/10">
                <h3 className="text-sm font-medium text-red-800 dark:text-red-400 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" /> Datos de la Alerta
                </h3>
                <input
                  type="text"
                  placeholder="ID de Registro"
                  value={alertContext.id}
                  onChange={(e) => setAlertContext({ ...alertContext, id: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm focus:border-red-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <input
                  type="text"
                  placeholder="Qflow"
                  value={alertContext.qflow}
                  onChange={(e) => setAlertContext({ ...alertContext, qflow: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm focus:border-red-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <input
                  type="text"
                  placeholder="Nombre del Asesor"
                  value={alertContext.advisorName}
                  onChange={(e) => setAlertContext({ ...alertContext, advisorName: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm focus:border-red-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={!audioFile || isAnalyzing}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-3 font-medium text-white transition-colors hover:bg-purple-700 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Analizando Audio...
                </>
              ) : (
                <>
                  <Play className="h-5 w-5" />
                  Generar {analysisMode === 'audit' ? 'Auditoría' : 'Alerta'}
                </>
              )}
            </button>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                {error}
              </div>
            )}
          </div>

          {/* Resultado */}
          <div className="flex flex-col rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
              <h3 className="font-medium text-zinc-900 dark:text-zinc-100">Resultado del Análisis</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {isAnalyzing ? (
                <div className="flex h-full flex-col items-center justify-center space-y-4 text-zinc-500">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
                  <p className="text-center text-sm">
                    La IA está transcribiendo y analizando la llamada.<br/>
                    Esto puede tomar unos minutos dependiendo de la duración del audio.
                  </p>
                </div>
              ) : result ? (
                <div className="prose prose-sm prose-zinc dark:prose-invert max-w-none">
                  <Markdown>{result}</Markdown>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                  El resultado aparecerá aquí.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
