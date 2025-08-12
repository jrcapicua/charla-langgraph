# Introducción a LangGraph: Del Chain al Graph

## ¿Qué es LangChain?

LangChain es un framework que facilita la construcción de aplicaciones con modelos de lenguaje (LLMs). Su concepto fundamental es la **cadena** (chain): una secuencia lineal de pasos que procesan información.

### Ejemplo básico con LangChain

```typescript
import { ChatOpenAI } from "langchain/chat_models/openai";
import { PromptTemplate } from "langchain/prompts";
import { LLMChain } from "langchain/chains";

// Crear un template de prompt
const prompt = PromptTemplate.fromTemplate(
  "Eres un asistente útil. Responde la pregunta: {question}"
);

// Crear el modelo
const model = new ChatOpenAI({ temperature: 0 });

// Crear la cadena
const chain = new LLMChain({ llm: model, prompt });

// Ejecutar la cadena
const result = await chain.call({ question: "¿Qué es la inteligencia artificial?" });
```

## Las limitaciones de las cadenas lineales

Las cadenas funcionan bien para flujos simples, pero tienen limitaciones:

### 1. **Flujo lineal rígido**
```typescript
// Una cadena típica: A → B → C → D
const chain = prompt.pipe(model).pipe(outputParser);
```

### 2. **Sin condicionales complejas**
```typescript
// ¿Qué pasa si necesitamos esto?
// A → B → ¿Condición? 
//         ├─ Si → C → D
//         └─ No → E → F → volver a B?
```

### 3. **Sin memoria persistente entre ejecuciones**
```typescript
// Cada ejecución es independiente
await chain1.call({ input: "Paso 1" });
await chain2.call({ input: "Paso 2" }); // No recuerda el paso 1
```

## Casos de uso que requieren más flexibilidad

### Agente conversacional con memoria
```typescript
// Necesitamos:
// 1. Recordar conversaciones anteriores
// 2. Tomar decisiones basadas en el contexto
// 3. Ejecutar diferentes acciones según la situación
// 4. Posibilidad de hacer loops o volver a pasos anteriores
```

### Sistema de análisis multi-paso
```typescript
// Flujo deseado:
// Entrada → Análisis inicial → ¿Necesita más info?
//                              ├─ Sí → Buscar datos → Volver a análisis
//                              └─ No → Generar respuesta → ¿Satisfactorio?
//                                                          ├─ Sí → Fin
//                                                          └─ No → Refinar
```

## ¿Por qué necesitamos LangGraph?

LangGraph surge para resolver estas limitaciones ofreciendo:

### 🔄 **Flujos no lineales**
- Condicionales complejas
- Loops y ciclos
- Branching (ramificación)

### 🧠 **Estado persistente**
- Memoria compartida entre nodos
- Contexto que se mantiene durante toda la ejecución

### 🔧 **Control granular**
- Decisión de qué nodo ejecutar siguiente
- Posibilidad de interrumpir y resumir
- Manejo de errores por nodo

### 📊 **Visualización del flujo**
- Grafos que representan visualmente el flujo
- Debugging más fácil

## La evolución conceptual

```typescript
// De esto (LangChain):
A → B → C → D

// A esto (LangGraph):
    ┌─── C ───┐
    ↓         ↓
A → B ←──── D → E
    ↑         ↓
    └─── F ←──┘
```

## Próximo paso: LangGraph

Con esta base, ahora podemos entender cómo LangGraph nos permite:
- Crear **grafos de estado** en lugar de cadenas lineales
- Construir **agentes más sofisticados** con memoria y decisiones complejas
- Tener **control total** sobre el flujo de ejecución

LangGraph no reemplaza a LangChain, sino que lo **extiende** para casos de uso más avanzados donde necesitamos flexibilidad y control granular del flujo de datos.