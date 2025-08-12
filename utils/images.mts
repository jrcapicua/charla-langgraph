import * as fs from 'fs/promises';
import * as path from 'path';

export async function saveGraphAsPng(graph: any, imageName: string) {
  const imagesDir = path.resolve('images');
  // Crea el directorio si no existe
  await fs.mkdir(imagesDir, { recursive: true });

  const drawableGraph = graph.getGraph();
  const image = await drawableGraph.drawMermaidPng();
  const arrayBuffer = await image.arrayBuffer();
  const nodeBuffer = Buffer.from(arrayBuffer);

  const filePath = path.join(imagesDir, `${imageName}.png`);
  await fs.writeFile(filePath, nodeBuffer);

  console.log(`Imagen del grafo guardada en: ${filePath}`);
}
