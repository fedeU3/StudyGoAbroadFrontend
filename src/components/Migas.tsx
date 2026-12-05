import { Breadcrumbs, Link, Typography } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Link as RouterLink } from 'react-router';

export type Miga = { label: string; to?: string };

const Migas = ({ items }: { items: Miga[] }) => (
  <Breadcrumbs separator={<ChevronRightIcon sx={{ fontSize: 16 }} />}>
    {items.map((m) =>
      m.to ? (
        <Link
          key={m.label}
          component={RouterLink}
          to={m.to}
          underline="hover"
          sx={{ fontSize: 14, fontWeight: 500, color: 'primary.main' }}
        >
          {m.label}
        </Link>
      ) : (
        <Typography key={m.label} sx={{ fontSize: 14, color: 'text.secondary' }}>
          {m.label}
        </Typography>
      ),
    )}
  </Breadcrumbs>
);

export default Migas;
