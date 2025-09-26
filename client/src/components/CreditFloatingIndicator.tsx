import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Sparkles, 
  X, 
  AlertTriangle, 
  Zap,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { formatNumber } from '@/lib/formatters';

interface CreditStatusData {
  availableCredits: number;
  usedCredits: number;
  totalCredits: number;
  usagePercentage: number;
}

interface CreditFloatingIndicatorProps {
  show?: boolean;
  onHide?: () => void;
}

export function CreditFloatingIndicator({ show = true, onHide }: CreditFloatingIndicatorProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(show);
  
  const { data: creditStatus, isLoading } = useQuery<CreditStatusData>({
    queryKey: ['/api/credits/status'],
    refetchInterval: 30000,
    enabled: isVisible,
  });

  useEffect(() => {
    setIsVisible(show);
  }, [show]);

  if (!isVisible || isLoading) return null;

  const isLowCredits = creditStatus && creditStatus.availableCredits < 10;
  const creditsLeft = creditStatus?.availableCredits || 0;

  const handleClose = () => {
    setIsVisible(false);
    onHide?.();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm">
      <Card className={`${
        isLowCredits 
          ? 'bg-gradient-to-r from-red-900 to-red-800 border-red-700' 
          : 'bg-gradient-to-r from-gray-900 to-gray-800 border-gray-700'
      } text-white shadow-xl`}>
        <CardContent className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className={`h-4 w-4 ${isLowCredits ? 'text-red-300' : 'text-blue-400'}`} />
              <span className="text-sm font-medium">Créditos</span>
              {creditStatus && (
                <Badge 
                  variant={isLowCredits ? "destructive" : "secondary"}
                  className="text-xs px-2 py-0"
                >
                  {formatNumber(creditsLeft)} restantes
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-gray-400 hover:text-white"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-gray-400 hover:text-white"
                onClick={handleClose}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {/* Progress Bar - Always Visible */}
          {creditStatus && (
            <div className="mb-3">
              <div className={`h-1.5 rounded-full overflow-hidden ${
                isLowCredits ? 'bg-red-800' : 'bg-gray-700'
              }`}>
                <div 
                  className={`h-full transition-all duration-300 ${
                    isLowCredits 
                      ? 'bg-red-400' 
                      : 'bg-gradient-to-r from-blue-500 to-blue-400'
                  }`}
                  style={{ width: `${Math.max(5, (creditsLeft / creditStatus.totalCredits) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Warning Message */}
          {isLowCredits && (
            <div className="flex items-center gap-2 mb-3 p-2 bg-red-800/50 rounded text-xs">
              <AlertTriangle className="h-3 w-3 text-red-300" />
              <span className="text-red-200">
                Seus créditos estão acabando! Entre em contato com o suporte.
              </span>
            </div>
          )}

          {/* Expanded Content */}
          {isExpanded && (
            <div className="space-y-3 pt-2 border-t border-gray-700">
              <div className="text-xs text-gray-300">Como usar seus créditos:</div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center justify-between p-1.5 bg-gray-800 rounded text-xs">
                  <span className="flex items-center gap-1">
                    <Zap className="h-3 w-3 text-blue-400" />
                    Conteúdo
                  </span>
                  <span className="text-blue-300">1</span>
                </div>
                <div className="flex items-center justify-between p-1.5 bg-gray-800 rounded text-xs">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-purple-400" />
                    Estratégia
                  </span>
                  <span className="text-purple-300">5</span>
                </div>
              </div>
              
              {creditStatus && (
                <div className="text-xs text-gray-400 text-center">
                  {creditStatus.usedCredits} de {creditStatus.totalCredits} créditos utilizados
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}