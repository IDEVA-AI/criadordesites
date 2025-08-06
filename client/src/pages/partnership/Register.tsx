import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Eye, EyeOff, Loader2, UserCheck, ArrowLeft } from "lucide-react";

const registerSchema = z.object({
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Senhas não conferem",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

interface ValidationData {
  validationId: number;
  name: string;
  email: string;
}

export default function PartnershipRegister() {
  const [, setLocation] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationData, setValidationData] = useState<ValidationData | null>(null);
  const { toast } = useToast();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    // Recupera dados da validação
    const storedData = sessionStorage.getItem('partnershipValidation');
    if (storedData) {
      const data = JSON.parse(storedData);
      setValidationData(data);
    } else {
      // Se não há dados de validação, redireciona
      toast({
        title: "Sessão expirada",
        description: "Faça a validação novamente.",
        variant: "destructive",
      });
      setLocation("/partnership/validation");
    }
  }, [setLocation, toast]);

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterFormData) => {
      if (!validationData) throw new Error("Dados de validação não encontrados");
      
      const response = await apiRequest("/api/partnership/register", {
        method: "POST",
        body: JSON.stringify({
          validationId: validationData.validationId,
          password: data.password,
          confirmPassword: data.confirmPassword,
        }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        // Armazena dados para próxima etapa
        sessionStorage.setItem('partnershipUser', JSON.stringify(data.user));
        toast({
          title: "Conta criada!",
          description: "Agora vamos selecionar seu plano.",
        });
        setLocation("/partnership/plans");
      } else {
        toast({
          title: "Erro no cadastro",
          description: data.error,
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Erro no cadastro",
        description: error.message || "Erro interno do sistema.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    registerMutation.mutate(data);
  };

  if (!validationData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
            <UserCheck className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Cadastro de Dados
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Complete seu cadastro para acessar o sistema
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Seus Dados</CardTitle>
            <CardDescription>
              Dados validados da escola + senha personalizada
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 mb-6">
              {/* Campos bloqueados vindos da validação */}
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Nome Completo
                </label>
                <Input
                  value={validationData.name}
                  disabled
                  className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Dados vindos da escola parceira
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email
                </label>
                <Input
                  value={validationData.email}
                  disabled
                  className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Dados vindos da escola parceira
                </p>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Senha</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Digite sua senha"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4 text-gray-500" />
                            ) : (
                              <Eye className="h-4 w-4 text-gray-500" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirmar Senha</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirme sua senha"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-4 w-4 text-gray-500" />
                            ) : (
                              <Eye className="h-4 w-4 text-gray-500" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={registerMutation.isPending}
                >
                  {registerMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Criando conta...
                    </>
                  ) : (
                    "Avançar"
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-4 text-center">
              <Button
                variant="ghost"
                className="p-0 h-auto font-normal text-sm"
                onClick={() => setLocation("/partnership/validation")}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar à validação
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}