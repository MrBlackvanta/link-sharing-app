import { changeProfile } from "@/store";
import { useEffect, useRef } from "react";

export function useEarlyTyping() {
  const fieldsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const inputs = fieldsRef.current?.querySelectorAll("input") ?? [];
    for (const { name, value } of inputs) {
      if (value) changeProfile({ [name]: value });
    }
  }, []);

  return fieldsRef;
}
