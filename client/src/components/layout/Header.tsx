import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { VersionInfo } from "@/components/VersionInfo";
import { Lightbulb, Plus, User, Settings, LogOut, Crown } from "lucide-react";

interface HeaderProps {
  onNewProject?: () => void;
}

export default function Header({ onNewProject }: HeaderProps) {
  const { aluno, user } = useAuth(); // Keep user for compatibility
  const currentUser = aluno || user;
  const [, setLocation] = useLocation();

  // Get user plan information
  const { data: userPlan } = useQuery({
    queryKey: ['/api/aluno'],
    enabled: !!currentUser,
    select: (data: any) => {
      const plan = data?.partnershipPlan || data?.partnership_plan;
      if (!plan) return { name: 'Gratuito', color: 'bg-gray-100 text-gray-700' };
      
      const planMap: Record<string, { name: string; color: string }> = {
        'smart': { name: 'Smart', color: 'bg-purple-100 text-purple-700' },
        'pro': { name: 'Pro', color: 'bg-blue-100 text-blue-700' },
        'plus': { name: 'Plus', color: 'bg-emerald-100 text-emerald-700' }
      };
      
      return planMap[plan] || { name: 'Gratuito', color: 'bg-gray-100 text-gray-700' };
    }
  });

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/";
    } catch (error) {
      console.error("Logout error:", error);
      window.location.href = "/";
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name.split(" ")
      .map(part => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="bg-gradient-to-br from-primary to-primary-600 w-10 h-10 rounded-xl flex items-center justify-center">
            <Lightbulb className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Criador de Sites IA</h1>
            <p className="text-sm text-gray-500">Dashboard</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <VersionInfo />
          
          {onNewProject && (
            <Button 
              onClick={onNewProject}
              className="bg-gradient-to-r from-primary to-primary-600 text-white hover:opacity-90 transition-opacity"
            >
              <Plus className="w-5 h-5 mr-2" />
              Novo Projeto
            </Button>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={(currentUser as any)?.profilePhotoUrl} alt={(currentUser as any)?.name || (currentUser as any)?.firstName || "User"} />
                  <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                    {getInitials((currentUser as any)?.name || `${(currentUser as any)?.firstName} ${(currentUser as any)?.lastName}` || (currentUser as any)?.email)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64" align="end" forceMount>
              <div className="flex flex-col space-y-1 p-3">
                <p className="text-sm font-medium leading-none">{(currentUser as any)?.name || `${(currentUser as any)?.firstName} ${(currentUser as any)?.lastName}` || "Usuário"}</p>
                <p className="text-xs leading-none text-muted-foreground">{(currentUser as any)?.email}</p>
                
                {/* Plan Badge */}
                {userPlan && (
                  <div className="mt-2 pt-2">
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${userPlan.color}`}>
                      <Crown className="h-3.5 w-3.5" />
                      <span className="text-xs font-semibold">
                        Plano {userPlan.name}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer"
                onClick={() => setLocation('/profile')}
              >
                <User className="mr-2 h-4 w-4" />
                <span>Perfil</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="cursor-pointer"
                onClick={() => setLocation('/settings')}
              >
                <Settings className="mr-2 h-4 w-4" />
                <span>Configurações</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="cursor-pointer text-red-600 focus:text-red-600"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sair</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
