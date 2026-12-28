import { ResponseBlock } from '../../models/message.model';
import { placeholderImageDataUrl } from '../placeholder-image.util';

export function generateImageResponse(prompt: string): ResponseBlock[] {
  const seeds = [prompt + '-1', prompt + '-2', prompt + '-3'];

  return [
    {
      type: 'text',
      markdown: 'Image generation is **not connected to a real model yet** — here are placeholder tiles standing in for generated artwork:',
    },
    {
      type: 'image',
      images: seeds.map((seed, i) => ({
        url: placeholderImageDataUrl(seed, `Preview ${i + 1}`),
        alt: `Generated image placeholder ${i + 1}`,
        caption: `Placeholder — connect an image-generation backend for real output`,
        generated: true,
      })),
    },
  ];
}
