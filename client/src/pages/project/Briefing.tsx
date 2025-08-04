// Redirect to new universal briefing system
import { useEffect } from "react";
import { useParams, useLocation } from "wouter";

export default function BriefingPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    // Redirect to new universal briefing system
    setLocation(`/projects/${params.id}/briefing-new`);
  }, [params.id, setLocation]);

  return <div>Redirecionando para o novo sistema universal...</div>;
}