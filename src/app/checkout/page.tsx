import type { Metadata } from "next";
import { Checkout } from "@/components/Checkout";
import { provedorConfigurado } from "@/lib/pagamento";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function PaginaCheckout() {
  return <Checkout demonstracao={!provedorConfigurado()} />;
}
