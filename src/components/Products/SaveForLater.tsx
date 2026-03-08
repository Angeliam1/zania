import React from 'react';
import { Button } from '@/components/ui/button';
import { Bookmark } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Props {
  productId: string;
  productName: string;
}

const STORAGE_KEY = 'dd_saved_for_later';

export const getSavedForLater = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch { return []; }
};

export const toggleSaveForLater = (productId: string, productName: string): boolean => {
  const saved = getSavedForLater();
  const isSaved = saved.includes(productId);
  const updated = isSaved ? saved.filter(id => id !== productId) : [...saved, productId];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return !isSaved;
};

const SaveForLaterButton: React.FC<Props> = ({ productId, productName }) => {
  const [isSaved, setIsSaved] = React.useState(() => getSavedForLater().includes(productId));

  const handleToggle = () => {
    const nowSaved = toggleSaveForLater(productId, productName);
    setIsSaved(nowSaved);
    toast({
      title: nowSaved ? 'Saved for later' : 'Removed',
      description: nowSaved ? `${productName} saved.` : `${productName} removed from saved items.`,
    });
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleToggle} className="text-xs">
      <Bookmark className={`w-3.5 h-3.5 mr-1 ${isSaved ? 'fill-primary text-primary' : ''}`} />
      {isSaved ? 'Saved' : 'Save for Later'}
    </Button>
  );
};

export default SaveForLaterButton;
