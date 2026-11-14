import type { Metadata } from "next";
import { BoxForm } from "@/components/admin/BoxForm";

export const metadata: Metadata = { title: "Nueva caja" };

export default function NewBoxPage() {
  return (
    <BoxForm
      initial={{
        name: "",
        occasion: "",
        tagline: "",
        description: "",
        price: "",
        stock: 0,
        allowBackorder: true,
        isOffer: false,
        tint: "arena",
        personalizationEnabled: false,
        isActive: true,
        imageUrl: null,
        components: [],
      }}
    />
  );
}
