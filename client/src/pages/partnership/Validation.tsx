import { useState } from "react";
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
import { useNotification } from "@/hooks/use-notification";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, School, ArrowLeft } from "lucide-react";

const validationSchema = z.object({
  emailOrCpf: z.string().min(1, "Email ou CPF é obrigatório"),
});

type ValidationFormData = z.infer<typeof validationSchema>;

export default function PartnershipValidation() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { showSuccess, showError } = useNotification();
  const [validationData, setValidationData] = useState<any>(null);

  const form = useForm<ValidationFormData>({
    resolver: zodResolver(validationSchema),
    defaultValues: {
      emailOrCpf: "",
    },
  });

  const validateMutation = useMutation({
    mutationFn: async (data: ValidationFormData) => {
      const response = await apiRequest("/api/partnership/validate", {
        method: "POST",
        body: JSON.stringify(data),
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setValidationData(data.data);
        // Armazena dados no sessionStorage para próxima etapa
        sessionStorage.setItem('partnershipValidation', JSON.stringify(data.data));
        
        showSuccess(
          "Validação realizada com sucesso!",
          `Bem-vindo(a), ${data.data.name}! Redirecionando para o cadastro...`
        );
        
        setTimeout(() => setLocation("/partnership/register"), 3000);
      } else {
        showError("Validação falhou", data.error);
      }
    },
    onError: (error: any) => {
      showError(
        "Erro na validação",
        error.message || "Erro interno do sistema."
      );
    },
  });

  const onSubmit = (data: ValidationFormData) => {
    validateMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
            <School className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Acesso Parceria
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Valide seu acesso como aluno da escola parceira
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Validação de Acesso</CardTitle>
            <CardDescription>
              Digite seu email ou CPF utilizado na escola para verificar seu acesso
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="emailOrCpf"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email ou CPF</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="seu@email.com ou 000.000.000-00"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={validateMutation.isPending}
                >
                  {validateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Validando...
                    </>
                  ) : (
                    "Validar Acesso"
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-4 text-center">
              <Button
                variant="ghost"
                className="p-0 h-auto font-normal text-sm"
                onClick={() => setLocation("/login")}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar ao login
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Este acesso é exclusivo para alunos da escola parceira.
            <br />
            Em caso de dúvidas, entre em contato com a escola.
          </p>
        </div>
      </div>
    </div>
  );
}