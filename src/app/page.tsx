import { Loja } from "@/components/Loja";
import { provedorConfigurado } from "@/lib/pagamento";

export default function Home() {
  return <Loja demonstracao={!provedorConfigurado()} />;
}
