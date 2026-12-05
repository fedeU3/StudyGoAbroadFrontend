import { TablePagination } from '@mui/material';

type Props = {
  total: number;
  page: number;
  limit: number;
  onPage: (page: number) => void;
  onLimit?: (limit: number) => void;
  opciones?: number[];
};

/** Paginación del back (page empieza en 1) con los textos del Figma */
const Paginacion = ({ total, page, limit, onPage, onLimit, opciones = [10, 20, 50] }: Props) => (
  <TablePagination
    component="div"
    count={total}
    page={Math.max(0, page - 1)}
    rowsPerPage={limit}
    rowsPerPageOptions={onLimit ? opciones : []}
    onPageChange={(_, p) => onPage(p + 1)}
    onRowsPerPageChange={(e) => onLimit?.(Number(e.target.value))}
    labelRowsPerPage="Filas por página:"
    labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
    sx={{ borderTop: '1px solid', borderColor: 'divider', px: 1 }}
  />
);

export default Paginacion;
