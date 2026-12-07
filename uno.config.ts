import { defineConfig, presetUno, presetIcons } from 'unocss'
import { icons as lucide } from '@iconify-json/lucide'

export default defineConfig({
  presets: [
    presetUno(),
    presetIcons({
      collections: { lucide: () => lucide as any },
      scale: 1.2,
      warn: true,
      extraProperties: {
        'display': 'inline-block',
        'vertical-align': 'middle',
      },
    }),
  ],
})
