// =====================================================================
//  BARRA SUPERIOR (título da página e botão "voltar")
// =====================================================================

import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

// titulo: texto grande
// subtitulo: texto pequeno por baixo (opcional)
// voltarPara: endereço do botão "voltar" (opcional)
// painel: 'admin' ou 'lavandaria' (aceite por compatibilidade; já não muda nada)
export default function BarraSuperior({ titulo, subtitulo, voltarPara }: { titulo?: any; subtitulo?: any; voltarPara?: any; painel?: any }) {
  const navegar = useNavigate();

  return (
    <header className="barra-superior">
      {voltarPara && (
        <button type="button" className="botao-voltar" onClick={() => navegar(voltarPara)} title="Voltar">
          <ChevronLeft size={20} />
        </button>
      )}

      <div>
        <h1>{titulo}</h1>
        {subtitulo && <p className="subtitulo">{subtitulo}</p>}
      </div>
    </header>
  );
}
