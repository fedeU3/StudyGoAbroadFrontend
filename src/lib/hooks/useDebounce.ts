import { useEffect, useState } from 'react';

export const useDebounce = <T>(valor: T, ms = 350) => {
  const [demorado, setDemorado] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setDemorado(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return demorado;
};
