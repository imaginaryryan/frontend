// resources/js/app.tsx
import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from './hooks/use-appearance';
import { ToastProvider } from './hooks/use-toast';
import { ToastContainer } from './components/ui/toast';
import FlashMessage from './components/FlashMessage';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        // Create a wrapper component to handle passing flash data from Inertia props
        const AppWithToast = (props: any) => {
            const flash = props.initialPage?.props?.flash || {};
            return (
                <ToastProvider>
                    <FlashMessage flash={flash} />
                    <ToastContainer />
                    <App {...props} />
                </ToastProvider>
            );
        };

        root.render(<AppWithToast {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();