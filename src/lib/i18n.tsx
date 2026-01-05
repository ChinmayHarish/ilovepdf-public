/**
 * @file i18n.tsx
 * @description Provides internationalization context and hooks for the application.
 * Currently configured for English-only support but extensible for future languages.
 */

import React, { createContext, useContext, useState } from 'react';
import en from '../../messages/en.json';

/**
 * Type definition for the messages object structure based on the English source.
 */
type Messages = typeof en;

/**
 * Context definition for language management.
 */
interface LanguageContextType {
    /** Current locale code (e.g., 'en') */
    locale: string;
    /** Function to switch the current locale (currently no-op for English-only) */
    setLocale: (locale: string) => void;
    /** Translation function to retrieve strings by key */
    t: (key: keyof Messages) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * LanguageProvider Component
 * 
 * @param children - The child components that need access to translations.
 * @returns {JSX.Element} The provider component wrapping the application.
 */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
    /**
     * Retrieves the translation for a given key from the English messages.
     * Fallback to the key itself if no translation is found.
     * 
     * @param key - The translation key.
     * @returns {string} The translated string.
     */
    const t = (key: keyof Messages) => {
        return en[key as keyof typeof en] || key;
    };

    return (
        <LanguageContext.Provider value={{ locale: 'en', setLocale: () => { }, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

/**
 * Hook to access the translation context.
 * 
 * @throws {Error} If used outside of a LanguageProvider.
 * @returns {LanguageContextType} The language context including `t` function.
 */
export function useTranslation() {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useTranslation must be used within a LanguageProvider');
    }
    return context;
}
