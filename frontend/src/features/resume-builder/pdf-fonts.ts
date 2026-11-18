import { Font } from '@react-pdf/renderer'

export { getResumeFontFamily } from './font-families'

Font.register({
  family: 'Open Sans',
  fonts: [
    { src: new URL('./fonts/OpenSans-Regular.ttf', import.meta.url).href },
    {
      src: new URL('./fonts/OpenSans-Bold.ttf', import.meta.url).href,
      fontWeight: 'bold',
    },
  ],
})

Font.register({
  family: 'Liberation Serif',
  fonts: [
    {
      src: new URL('./fonts/LiberationSerif-Regular.ttf', import.meta.url).href,
    },
    {
      src: new URL('./fonts/LiberationSerif-Bold.ttf', import.meta.url).href,
      fontWeight: 'bold',
    },
  ],
})

Font.registerHyphenationCallback((word) => [word])
