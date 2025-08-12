import { z } from "zod";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import {
  MemorySaver,
  StateGraph,
  MessagesAnnotation,
  interrupt,
  Command,
  START,
  END,
} from "@langchain/langgraph";
import { saveGraphAsPng } from "../utils/images.mjs";
import { ChatOpenAI } from "@langchain/openai";

const pedirConfirmacion = (state: typeof MessagesAnnotation.State) => {
  // la salida de interrupt va a ser la respuesta que demos en el paso 2
  const mensaje_pidiendo_permiso = "¿Querés matar un gatito?";
  const respuesta_del_usuario = interrupt(mensaje_pidiendo_permiso);
  return {
    messages: [
      new AIMessage(mensaje_pidiendo_permiso),
      new HumanMessage(respuesta_del_usuario),
    ],
  };
};

const comoContinuar = async (state: typeof MessagesAnnotation.State) => {
  let result: boolean = false;

  // voy a crear una cadena que traduzca lo que dice el usuario en true/false
  const llm = new ChatOpenAI({ temperature: 0, verbose: true });
  const schema_decision = z.object({
    answer: z
      .boolean()
      .describe("El usuario dió permiso? true para si y false para no"),
  });
  const structuredLlm = llm.withStructuredOutput(schema_decision);

  // tomo el último mensaje, sería la "respuesta_del_usuario"...
  const last_message = state.messages.at(-1)?.content;

  // lo traducimos a un boolean
  result = (await structuredLlm.invoke(last_message as string)).answer;

  // retornamos un identificador (string)...
  return String(result);
};

function accionPermitida(state: typeof MessagesAnnotation.State) {
  return {
    messages: [new AIMessage("Listo, un gato menos.")],
  };
}

function accionRechazada(state: typeof MessagesAnnotation.State) {
  return {
    messages: [new AIMessage("El gatito se salvó de milagro.")],
  };
}

const checkpointer = new MemorySaver();

const grafo = new StateGraph(MessagesAnnotation)
  .addNode("pedirConfirmacion", pedirConfirmacion)
  .addNode("accionPermitida", accionPermitida)
  .addNode("accionRechazada", accionRechazada)
  .addEdge(START, "pedirConfirmacion")
  .addEdge("accionPermitida", END)
  .addEdge("accionRechazada", END)
  .addConditionalEdges("pedirConfirmacion", comoContinuar, {
    true: "accionPermitida",
    false: "accionRechazada",
  })
  .compile({ checkpointer });

await saveGraphAsPng(grafo, "human-in-the-loop");

const config = { configurable: { thread_id: "1" } };

// Paso 1: ejecutar hasta la interrupción
console.log("---Primer ejecución---");
const result = await grafo.invoke(
  {
    messages: [new HumanMessage("Hola, quiero hacer algo.")],
  },
  config
);
console.log(result);

// Paso 2: reiniciar desde la interrupción (resume)
console.log("---Segunda ejecución---");
const result2 = await grafo.invoke(
  new Command({ resume: "pa, estoy re pa esa" }),
  config
);
console.log(result2);
