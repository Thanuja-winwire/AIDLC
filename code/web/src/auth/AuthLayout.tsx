import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SchoolIcon from '@mui/icons-material/School';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

const HIGHLIGHTS = [
  'Browse courses and enroll in a click',
  'Track your progress lesson by lesson',
  'Earn a certificate when you finish',
];

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: Props) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { md: '1fr 1fr' } }}>
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 3,
          p: 8,
          color: 'common.white',
          background: 'linear-gradient(145deg, #153754 0%, #1f4e79 55%, #0f766e 100%)',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <SchoolIcon fontSize="large" />
          <Typography variant="h6">Meridian Learning Portal</Typography>
        </Stack>
        <Typography variant="h4" component="p" sx={{ maxWidth: 420 }}>
          Learn at your own pace and show what you know.
        </Typography>
        <Stack spacing={1.5}>
          {HIGHLIGHTS.map((text) => (
            <Stack key={text} direction="row" spacing={1.5} alignItems="center">
              <CheckCircleOutlineIcon fontSize="small" />
              <Typography>{text}</Typography>
            </Stack>
          ))}
        </Stack>
      </Box>
      <Box
        component="main"
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2, sm: 4 } }}
      >
        <Card sx={{ width: '100%', maxWidth: 440 }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Typography variant="h5" component="h1" gutterBottom>
              {title}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              {subtitle}
            </Typography>
            {children}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
