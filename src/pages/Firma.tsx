import {
  Container,
  Typography,
  Box,
  Button,
  Alert,
} from '@mui/material';
import {
  ArrowBack,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useFirma } from '../hooks/useFirma';
import { usePedido } from '../hooks/usePedido';
import { SignatureCanvas } from '../components/SignatureCanvas';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const Firma: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const pedidoId = id ? parseInt(id) : null;
  const navigate = useNavigate();
  const { pedido, isLoading } = usePedido(pedidoId);
  const { subirFirma, isUploading } = useFirma(pedidoId!);

  const handleSave = (signatureBase64: string) => {
    subirFirma(signatureBase64);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(`/buscar-pedido`)}
          sx={{ mr: 2 }}
        >
          Volver
        </Button>
        <Typography variant="h4" component="h1">
          Firma del Cliente
        </Typography>
      </Box>

      {pedido?.firma && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Ya existe una firma registrada para este pedido. Puedes reemplazarla dibujando una nueva.
        </Alert>
      )}

      <SignatureCanvas
        onSave={handleSave}
        existingSignature={pedido?.firma}
        isSaving={isUploading}
      />
    </Container>
  );
};

