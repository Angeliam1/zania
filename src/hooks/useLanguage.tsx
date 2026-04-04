import { useEffect, useState } from 'react';

// Define the available languages and translations
const translations = {
    en: {
        greeting: 'Hello',
        farewell: 'Goodbye',
    },
    sw: {
        greeting: 'Habari',
        farewell: 'Kwaherini',
    },
    // Add other languages here
};

const useLanguage = () => {
    const [language, setLanguage] = useState('en'); // Default language is English

    const translate = (key) => {
        return translations[language][key] || key;
    };

    const switchLanguage = (lang) => {
        if (translations[lang]) {
            setLanguage(lang);
        }
    };

    useEffect(() => {
        // Example: Load language from localStorage
        const savedLanguage = localStorage.getItem('language');
        if (savedLanguage && translations[savedLanguage]) {
            setLanguage(savedLanguage);
        }
    }, []);

    useEffect(() => {
        // Persist language to localStorage
        localStorage.setItem('language', language);
    }, [language]);

    return { language, translate, switchLanguage };
};

export default useLanguage;
