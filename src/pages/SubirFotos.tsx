import {
  Container,
  Typography,
  Box,
  Button,
} from '@mui/material';
import {
  ArrowBack,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { usePhotos } from '../hooks/usePhotos';
import { UploadPhotos } from '../components/UploadPhotos';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const SubirFotos: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const pedidoId = id ? parseInt(id) : null;
  const navigate = useNavigate();
  const { fotos, isLoading, subirFotos, isUploading } = usePhotos(pedidoId);

  const handleUpload = (files: File[]) => {
    subirFotos(files);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  const existingPhotoUrls = fotos.map((foto) => foto.url);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(`/buscar-pedido`)}
          sx={{ mr: 2 }}
        >
          Volver
        </Button>
        <Typography variant="h4" component="h1">
          Subir Fotografías
        </Typography>
      </Box>

      <UploadPhotos
        onUpload={handleUpload}
        existingPhotos={existingPhotoUrls}
        maxPhotos={10}
        maxSizeMB={5}
        isUploading={isUploading}
      />
    </Container>
  );
};

