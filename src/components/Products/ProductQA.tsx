import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, ThumbsUp, ChevronDown, ChevronUp, Send } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

interface Question {
  id: string;
  user_name: string | null;
  question: string;
  created_at: string;
  answers: Answer[];
}

interface Answer {
  id: string;
  user_name: string | null;
  answer: string;
  is_seller_answer: boolean;
  helpful_count: number;
  created_at: string;
}

interface ProductQAProps {
  productId: string;
}

const ProductQA: React.FC<ProductQAProps> = ({ productId }) => {
  const { user } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [newQuestion, setNewQuestion] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [newAnswer, setNewAnswer] = useState('');
  const [expandedQ, setExpandedQ] = useState<Set<string>>(new Set());
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, [productId]);

  const fetchQuestions = async () => {
    try {
      const { data: qData } = await supabase
        .from('product_questions')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (!qData) { setQuestions([]); return; }

      const questionsWithAnswers: Question[] = [];
      for (const q of qData) {
        const { data: aData } = await supabase
          .from('product_answers')
          .select('*')
          .eq('question_id', q.id)
          .order('created_at', { ascending: true });

        questionsWithAnswers.push({
          ...q,
          answers: (aData || []) as Answer[],
        });
      }
      setQuestions(questionsWithAnswers);
    } catch (err) {
      console.error('Error fetching Q&A:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!user) { toast({ title: "Sign in required", variant: "destructive" }); return; }
    if (!newQuestion.trim()) return;

    const { error } = await supabase.from('product_questions').insert({
      product_id: productId,
      user_id: user.id,
      user_name: user.email?.split('@')[0] || 'Customer',
      question: newQuestion.trim(),
    });

    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    setNewQuestion('');
    toast({ title: "Question submitted!" });
    fetchQuestions();
  };

  const handleAnswer = async (questionId: string) => {
    if (!user) { toast({ title: "Sign in required", variant: "destructive" }); return; }
    if (!newAnswer.trim()) return;

    const { error } = await supabase.from('product_answers').insert({
      question_id: questionId,
      user_id: user.id,
      user_name: user.email?.split('@')[0] || 'Customer',
      answer: newAnswer.trim(),
    });

    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    setNewAnswer('');
    setReplyingTo(null);
    toast({ title: "Answer posted!" });
    fetchQuestions();
  };

  const toggleExpand = (id: string) => {
    setExpandedQ(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };

  const displayedQuestions = showAll ? questions : questions.slice(0, 3);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map(i => (
          <div key={i} className="animate-pulse bg-muted/30 rounded-xl p-4 space-y-2">
            <div className="h-4 bg-muted rounded w-3/4" />
            <div className="h-3 bg-muted rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-black flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          Customer Questions & Answers
          {questions.length > 0 && (
            <Badge variant="secondary" className="text-xs">{questions.length}</Badge>
          )}
        </h3>
      </div>

      {/* Ask Question */}
      <div className="bg-muted/20 rounded-xl p-4 border border-border/30 space-y-3">
        <p className="text-sm font-semibold text-foreground">Have a question? Ask the community!</p>
        <Textarea
          value={newQuestion}
          onChange={(e) => setNewQuestion(e.target.value)}
          placeholder="Type your question about this product..."
          className="min-h-[60px] resize-none bg-background rounded-xl text-sm"
        />
        <Button onClick={handleAskQuestion} disabled={!newQuestion.trim()} size="sm" className="rounded-lg">
          <Send className="w-3.5 h-3.5 mr-1.5" />
          Ask Question
        </Button>
      </div>

      {/* Questions List */}
      {questions.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No questions yet. Be the first to ask!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedQuestions.map((q) => (
            <div key={q.id} className="bg-card rounded-xl border border-border/30 overflow-hidden">
              <button
                onClick={() => toggleExpand(q.id)}
                className="w-full text-left p-4 flex items-start gap-3 hover:bg-muted/20 transition-colors"
              >
                <Badge className="bg-primary/10 text-primary border-0 font-bold text-xs mt-0.5 flex-shrink-0">Q</Badge>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{q.question}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    <span>{q.user_name || 'Anonymous'}</span>
                    <span>·</span>
                    <span>{new Date(q.created_at).toLocaleDateString()}</span>
                    <span>·</span>
                    <span>{q.answers.length} answer{q.answers.length !== 1 ? 's' : ''}</span>
                  </div>
                </div>
                {expandedQ.has(q.id) ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />}
              </button>

              {expandedQ.has(q.id) && (
                <div className="border-t border-border/30 bg-muted/10 p-4 space-y-3">
                  {q.answers.map((a) => (
                    <div key={a.id} className="flex items-start gap-3">
                      <Badge className={`flex-shrink-0 mt-0.5 text-xs font-bold border-0 ${a.is_seller_answer ? 'bg-emerald-500/10 text-emerald-600' : 'bg-secondary text-secondary-foreground'}`}>
                        {a.is_seller_answer ? 'Seller' : 'A'}
                      </Badge>
                      <div>
                        <p className="text-sm text-foreground">{a.answer}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          <span>{a.user_name || 'Anonymous'}</span>
                          <span>·</span>
                          <span>{new Date(a.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {replyingTo === q.id ? (
                    <div className="space-y-2 pt-2">
                      <Textarea
                        value={newAnswer}
                        onChange={(e) => setNewAnswer(e.target.value)}
                        placeholder="Write your answer..."
                        className="min-h-[50px] resize-none bg-background rounded-lg text-sm"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleAnswer(q.id)} disabled={!newAnswer.trim()} className="rounded-lg text-xs">Post Answer</Button>
                        <Button size="sm" variant="ghost" onClick={() => { setReplyingTo(null); setNewAnswer(''); }} className="text-xs">Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setReplyingTo(q.id)} className="text-xs text-primary">
                      Answer this question
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))}

          {questions.length > 3 && (
            <Button variant="ghost" onClick={() => setShowAll(!showAll)} className="w-full text-sm">
              {showAll ? 'Show less' : `See all ${questions.length} questions`}
              {showAll ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductQA;
