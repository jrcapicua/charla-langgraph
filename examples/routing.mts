import { HumanMessage, AIMessage } from "@langchain/core/messages";
import {
  START,
  END,
  MemorySaver,
  StateGraph,
  Annotation,
  MessagesAnnotation,
  Command,
  interrupt,
} from "@langchain/langgraph";
import { saveGraphAsPng } from "../utils/images.mjs";

const MiGrafoAnnotation = Annotation.Root({
  // al usar las spec de MessagesAnnotation el update suma mensajes...
  ...MessagesAnnotation.spec,
  approved: Annotation<boolean>({
    // esto es para indicarle como manejar las modificaciones al estado
    // para este valor, se puede pisar.. concatenar si son listas, etc..
    reducer: (state: boolean, update: boolean) => {
      state = update;
      return state;
    },
    default: () => false,
  }),
});
type State = typeof MiGrafoAnnotation.State;

async function pedirPermiso(state: State) {
  const ai_message = "¿Querés matar un gatito?";
  const answer = await interrupt(ai_message);
  const { approved } = answer;
  return new Command({
    update: {
      approved: approved,
      messages: [
        new AIMessage(ai_message),
        new HumanMessage(`${approved ? "Dale pa'lante." : "No, tas loco."}`),
      ],
    },
    goto: approved ? "accionPermitida" : "accionRechazada",
  });
}

function accionPermitida(state: State) {
  return {
    messages: [new AIMessage("Listo, un gato menos.")],
  };
}

function accionRechazada(state: State) {
  return {
    messages: [new AIMessage("El gatito se salvó de milagro.")],
  };
}

const checkpointer = new MemorySaver();

const grafo = new StateGraph(MiGrafoAnnotation)
  .addNode("pedirPermiso", pedirPermiso, {
    ends: ["accionPermitida", "accionRechazada"],
  })
  .addNode("accionPermitida", accionPermitida)
  .addNode("accionRechazada", accionRechazada)
  .addEdge(START, "pedirPermiso")
  .addEdge("accionPermitida", END)
  .addEdge("accionRechazada", END)
  .compile({ checkpointer });

await saveGraphAsPng(grafo, "routing");

const config = { configurable: { thread_id: "1" } };

console.log("---Primer ejecución---");
const result = await grafo.invoke(
  {
    messages: [new HumanMessage("Hola, quiero hacer algo.")],
  },
  config
);
console.log(result);

console.log("---Segunda ejecución---");
const result2 = await grafo.invoke(
  new Command({
    // podemos mandar lo que sea...
    resume: {
      approved: true,
    },
  }),
  config
);
console.log(result2);
