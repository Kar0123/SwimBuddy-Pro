import { extendTheme } from '@chakra-ui/react'

const swimTheme = extendTheme({
  colors: {
    swim: {
      blue: {
        50: '#E6F7FF',
        100: '#BAE7FF', 
        200: '#91D5FF',
        300: '#69C0FF',
        400: '#40A9FF',
        500: '#1890FF',
        600: '#096DD9',
        700: '#0050B3',
        800: '#003A8C',
        900: '#002766',
      },
      aqua: {
        50: '#E6FFFB',
        100: '#B5F5EC',
        200: '#87E8DE',
        300: '#5CDBD3',
        400: '#36CFC9',
        500: '#13C2C2',
        600: '#08979C',
        700: '#006D75',
        800: '#00474F',
        900: '#002329',
      },
      teal: {
        50: '#E6FFFB',
        100: '#B3F5EC',
        200: '#7FEBE0',
        300: '#4CE1D4',
        400: '#19D7C8',
        500: '#00A693',
        600: '#008275',
        700: '#005E57',
        800: '#003A39',
        900: '#00161B',
      },
      wave: {
        50: '#F0F9FF',
        100: '#E0F2FE',
        200: '#BAE6FD',
        300: '#7DD3FC',
        400: '#38BDF8',
        500: '#0EA5E9',
        600: '#0284C7',
        700: '#0369A1',
        800: '#075985',
        900: '#0C4A6E',
      }
    },
    brand: {
      50: '#E6F7FF',
      100: '#BAE7FF',
      200: '#91D5FF', 
      300: '#69C0FF',
      400: '#40A9FF',
      500: '#1890FF',
      600: '#096DD9',
      700: '#0050B3',
      800: '#003A8C',
      900: '#002766',
    }
  },
  fonts: {
    heading: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
  },
  components: {
    Button: {
      baseStyle: {
        fontWeight: 'semibold',
        borderRadius: 'lg',
      },
      variants: {
        swim: {
          bg: 'linear-gradient(135deg, #1890FF 0%, #36CFC9 100%)',
          color: 'white',
          _hover: {
            bg: 'linear-gradient(135deg, #096DD9 0%, #13C2C2 100%)',
            transform: 'translateY(-2px)',
            boxShadow: 'lg',
          },
          _active: {
            transform: 'translateY(0)',
          },
          transition: 'all 0.2s ease',
        },
        swimOutline: {
          borderColor: 'swim.blue.500',
          color: 'swim.blue.500',
          _hover: {
            bg: 'swim.blue.50',
            transform: 'translateY(-1px)',
          },
        }
      }
    },
    Card: {
      baseStyle: {
        container: {
          borderRadius: 'xl',
          boxShadow: 'lg',
          overflow: 'hidden',
        }
      }
    },
    Badge: {
      variants: {
        swim: {
          bg: 'linear-gradient(135deg, #1890FF 0%, #36CFC9 100%)',
          color: 'white',
          fontWeight: 'bold',
          px: 3,
          py: 1,
          borderRadius: 'full',
        }
      }
    }
  },
  styles: {
    global: {
      body: {
        bg: 'linear-gradient(135deg, #F0F9FF 0%, #E6FFFB 100%)',
        minHeight: '100vh',
      },
    },
  },
})

export default swimTheme
