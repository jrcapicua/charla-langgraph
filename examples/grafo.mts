import {
  StateGraph,
  MessagesAnnotation,
  START,
  END,
} from "@langchain/langgraph";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { ChatOpenAI } from "@langchain/openai";
import { TavilySearch } from "@langchain/tavily";
import { saveGraphAsPng } from "../utils/images.mjs";

const tools = [new TavilySearch()];
const model = new ChatOpenAI({ temperature: 0, verbose: true }).bindTools(
  tools
);
const toolNode = new ToolNode(tools);

const callLLM = async ({ messages }: typeof MessagesAnnotation.State) => ({
  messages: [await model.invoke(messages)],
});

const shouldContinue = ({ messages }: typeof MessagesAnnotation.State) => {
  const last = messages.at(-1);
  // venimos siempre desde el agente :)
  return (last! as AIMessage).tool_calls?.length ? "tools" : END;
};

const graph = new StateGraph(MessagesAnnotation)
  .addNode("agent", callLLM)
  .addEdge(START, "agent")
  .addNode("tools", toolNode)
  .addEdge("tools", "agent")
  .addConditionalEdges("agent", shouldContinue)
  .compile();

await saveGraphAsPng(graph, "grafo");

const result = await graph.invoke(
  {
    messages: [new HumanMessage("¿Qué es LangGraph?")],
  },
  { recursionLimit: 4 }
);

console.log(result.messages.at(-1)?.content);
