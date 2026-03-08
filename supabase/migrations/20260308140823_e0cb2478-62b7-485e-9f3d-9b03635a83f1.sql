
-- Product Q&A table
CREATE TABLE public.product_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_name TEXT,
  question TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.product_answers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_id UUID NOT NULL REFERENCES public.product_questions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_name TEXT,
  answer TEXT NOT NULL,
  is_seller_answer BOOLEAN DEFAULT false,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.product_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_answers ENABLE ROW LEVEL SECURITY;

-- Everyone can view questions and answers
CREATE POLICY "Questions viewable by everyone" ON public.product_questions FOR SELECT USING (true);
CREATE POLICY "Answers viewable by everyone" ON public.product_answers FOR SELECT USING (true);

-- Authenticated users can ask questions
CREATE POLICY "Authenticated can ask questions" ON public.product_questions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Authenticated users can answer
CREATE POLICY "Authenticated can answer" ON public.product_answers FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Admins can manage all
CREATE POLICY "Admins manage questions" ON public.product_questions FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admins manage answers" ON public.product_answers FOR ALL USING (is_admin(auth.uid()));
