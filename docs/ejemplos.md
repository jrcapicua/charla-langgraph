# Charla: Flujos inteligentes con LangGraph.js

## 1. Conceptos básicos *(archivo: conceptos.mts)*

### ¿Qué se ve en este ejemplo?
- Un `StateGraph` súper simple: toma un string, le agrega “Hola” y sale.
- Estado definido con `Annotation.Root` (input + output).
- Nodos puros: nada de efectos raros, solo transformaciones.

### Demo
1. Abrir `conceptos.mts`  
2. Señalar el shape del estado  
3. Invocar el grafo y leer el console.log  

---

## 2. Agente listo en un comando *(archivo: prebuild.mts)*

### ¿Qué se ve en este ejemplo?
- `createReactAgent` + TavilySearch + MemorySaver = agente conversacional en dos líneas.
- Límite de recursión para que no se quede dando vueltas.
- Memoria por `thread_id`.

### Demo
1. Abrir `prebuild.mts`  
2. Ejecutar y preguntar “¿Capital de Uruguay?”  
3. Ver respuesta en consola  

---

## 3. Tu propio grafo a medida *(archivo: grafo.mts)*

### ¿Qué se ve en este ejemplo?
- Armamos nodos personalizados (`callLLM`) y prefabricados (`ToolNode`).
- Lógica condicional: si pide herramienta → nodo “tools”, sino → fin.
- Guardamos el grafo con `saveGraphAsPng` para entender qué pasó.

### Demo
1. Revisar `grafo.mts`  
2. Correr y ver el PNG del diagrama  
3. Explicar condicionales y recursión limitada  

---

## 4. Human-in-the-loop *(archivo: human-in-the-loop.mts)*

### ¿Qué se ve en este ejemplo?
- El grafo se pausa con `interrupt`, pregunta al humano y espera respuesta.
- Luego `Command({ resume })` retoma con el input externo.
- Ideal para flujos donde hace falta validación o revisión manual.

### Demo
1. Ejecutar primer run: se frena con pregunta  
2. Copiar “si” o “no” en consola y reejecutar  
3. Ver cómo continúa el grafo con la decisión humana  

---

## 5. Flujos con routing *(archivo: routing.mts)*

### ¿Qué se ve en este ejemplo?

Este demo muestra cómo extender el grafo con anotaciones custom y rutas dinámicas: usamos `Annotation.Root` con reducers, `interrupt` y `Command` con `goto` para ramificar el flujo. Ideal para escenarios donde el estado y la ruta cambian según datos o permisos.

### Demo
1. Abrir `routing.mts`  
2. Ejecutar y ver la primera pausa/interrupción  
3. Mostrar cómo cambia la ruta al usar `resume` con `goto`  
4. Revisar el PNG generado y cómo refleja las diferentes rutas  

