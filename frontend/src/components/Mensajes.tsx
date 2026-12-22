export function Alerta({ texto }: { texto: string | null }) {
  return texto ? (
    <p role="alert" className="error">
      {texto}
    </p>
  ) : null;
}

export function Exito({ texto }: { texto: string | null }) {
  return texto ? (
    <p role="status" className="exito">
      {texto}
    </p>
  ) : null;
}
