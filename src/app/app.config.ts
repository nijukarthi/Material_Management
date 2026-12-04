import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { MessageService } from 'primeng/api';
import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/themes';

import { routes } from './app.routes';

// Aura with the portal's orange as the primary colour
const SiteStock = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{orange.50}', 100: '{orange.100}', 200: '{orange.200}', 300: '{orange.300}',
      400: '{orange.400}', 500: '{orange.500}', 600: '{orange.600}', 700: '{orange.700}',
      800: '{orange.800}', 900: '{orange.900}', 950: '{orange.950}'
    },
    colorScheme: {
      light: {
        primary: {
          color: '#f28c28',
          contrastColor: '#14213d',
          hoverColor: '#e07b16',
          activeColor: '#c96f0a'
        }
      }
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    MessageService,
    providePrimeNG({
      theme: {
        preset: SiteStock,
        options: { darkModeSelector: false, cssLayer: { name: 'primeng', order: 'theme, base, primeng' } }
      }
    })
  ]
};
