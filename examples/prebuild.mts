import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { TavilySearch } from "@langchain/tavily";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";

const tavilyTool = new TavilySearch({
  maxResults: 3,
});

const tools = [tavilyTool];
const llm = new ChatOpenAI({ temperature: 0, verbose: true });
const checkpoint = new MemorySaver();

const agent = createReactAgent({
  llm,
  tools,
  checkpointSaver: checkpoint,
});

const agentWithRecursionLimit = agent.withConfig({ recursionLimit: 4});

const result = await agentWithRecursionLimit.invoke(
  {
    messages: [new HumanMessage("¿Cuál es la capital de Uruguay?")],
  },
  { configurable: { thread_id: "demo-1" } }
);

console.log(result.messages.at(-1)?.content);
