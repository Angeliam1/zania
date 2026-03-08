import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export function useProductQA(productId: string) {
  const [questionCount, setQuestionCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      const { count } = await supabase
        .from('product_questions')
        .select('*', { count: 'exact', head: true })
        .eq('product_id', productId);
      setQuestionCount(count || 0);
    };
    if (productId) fetchCount();
  }, [productId]);

  return { questionCount };
}
