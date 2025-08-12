import { Annotation, StateGraph, START } from "@langchain/langgraph";

const State = Annotation.Root({
  input: Annotation<string>(),
  output: Annotation<string>(),
});

const saludo = (state: typeof State.State) => ({
  output: `Hola ${state.input}`,
});

const graph = new StateGraph(State)
  .addNode("saludo", saludo)
  .addEdge(START, "saludo")
  .compile();

const result = await graph.invoke({ input: "LangGraph" });
console.log(result); // { input: 'LangGraph', output: 'Hola LangGraph' }}