import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Lightbulb, FileText, Layout, Code, LogIn, UserPlus } from "lucide-react";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();

  const handleLogin = () => {
    setLocation("/login");
  };

  const handleRegister = () => {
    setLocation("/register");
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary to-primary-600 text-white flex-col justify-center items-center p-12 relative overflow-hidden">
        {/* Modern geometric background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full"></div>
          <div className="absolute top-40 right-20 w-20 h-20 bg-white rounded-full"></div>
          <div className="absolute bottom-20 left-20 w-24 h-24 bg-white rounded-full"></div>
        </div>
        
        <div className="relative z-10 max-w-md text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Lightbulb className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold mb-4">Criador de Sites IA</h1>
            <p className="text-lg text-white/90 leading-relaxed">
              Transforme dados da sua empresa em sites profissionais usando o poder da inteligência artificial
            </p>
          </div>
          
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-green-400 rounded-full flex items-center justify-center">
                  <Check className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">Briefing Estratégico</div>
                  <div className="text-sm text-white/70">Definição completa do projeto</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-blue-400 rounded-full flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">Conteúdo Profissional</div>
                  <div className="text-sm text-white/70">Textos gerados por IA</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-purple-400 rounded-full flex items-center justify-center">
                  <Code className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">Código Pronto</div>
                  <div className="text-sm text-white/70">Prompt otimizado para IA</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="lg:hidden mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Bem-vindo</h2>
            <p className="text-gray-600">Entre na sua conta ou crie uma conta para começar</p>
          </div>
          
          <div className="space-y-4">
            <Button 
              onClick={handleLogin}
              className="w-full h-12 bg-gradient-to-r from-primary to-primary-600 hover:opacity-90 transition-opacity text-white font-medium"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Entrar
            </Button>
            
            <Button 
              onClick={handleRegister}
              variant="outline"
              className="w-full h-12 font-medium"
            >
              <UserPlus className="w-5 h-5 mr-2" />
              Criar Conta
            </Button>
            
            <div className="text-center text-sm text-gray-500">
              Faça login ou crie sua conta para começar a criar sites profissionais com IA
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
