import BikeForm from "@/components/BikeForm";
import React from "react";
import { useRouter } from "next/router";

export default function ListBike() {
  const router = useRouter();
  const mode = router.query.mode as string | undefined; // "register" or "rent"
  
  return <BikeForm mode={mode} />;
}
