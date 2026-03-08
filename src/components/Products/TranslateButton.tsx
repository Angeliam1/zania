import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Languages, Loader2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface TranslateButtonProps {
  text: string;
  onTranslated: (translated: string, lang: string) => void;
}

const languages = [
  { code: 'sw', name: 'Kiswahili', flag: '🇰🇪' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
];

const TranslateButton: React.FC<TranslateButtonProps> = ({ text, onTranslated }) => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [open, setOpen] = useState(false);

  const handleTranslate = useCallback(async (targetLang: string) => {
    if (!text) return;
    setIsTranslating(true);
    setOpen(false);

    try {
      const { data, error } = await supabase.functions.invoke('translate-product', {
        body: { text, targetLang },
      });

      if (error) throw error;
      if (data?.translated) {
        onTranslated(data.translated, targetLang);
        toast({ title: '🌐 Translated!', description: `Content translated to ${languages.find(l => l.code === targetLang)?.name}` });
      }
    } catch (err) {
      console.error('Translation error:', err);
      toast({ title: 'Translation failed', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setIsTranslating(false);
    }
  }, [text, onTranslated]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" disabled={isTranslating} className="gap-1.5">
          {isTranslating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Languages className="h-3.5 w-3.5" />}
          {isTranslating ? 'Translating...' : 'Translate'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-2" align="end">
        <div className="space-y-1">
          {languages.map(lang => (
            <button key={lang.code} onClick={() => handleTranslate(lang.code)}
              className="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-accent transition-colors flex items-center gap-2">
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default TranslateButton;
