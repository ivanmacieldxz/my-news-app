import { Mail } from "lucide-react";
import { Github, Linkedin } from "@/components/ui/Icons";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-border py-8 bg-muted/20">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-muted-foreground text-sm">
        <p>
          Diseñado y construido por <span className="text-primary font-medium">Iván Emanuel Maciel</span>
        </p>
        <div className="flex items-center gap-6">
          <a href="https://github.com/ivanmacieldxz" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
            <Github size={20} />
          </a>
          <a href="https://www.linkedin.com/in/iv%C3%A1n-maciel-344a543b2/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
            <Linkedin size={20} />
          </a>
          <a href="mailto:ivanemanuelmaciel@gmail.com" className="hover:text-primary transition-colors">
            <Mail size={20} />
          </a>
        </div>
        <p>&copy; {currentYear}. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
