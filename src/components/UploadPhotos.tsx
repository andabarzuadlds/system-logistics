import {
  Box,
  Button,
  Grid,
  Typography,
  Card,
  CardMedia,
  IconButton,
  Alert,
} from '@mui/material';
import {
  CloudUpload,
  Delete,
  PhotoCamera,
} from '@mui/icons-material';
import { useState, useRef, ChangeEvent } from 'react';

interface UploadPhotosProps {
  onUpload: (files: File[]) => void;
  existingPhotos?: string[];
  maxPhotos?: number;
  maxSizeMB?: number;
  isUploading?: boolean;
}

export const UploadPhotos: React.FC<UploadPhotosProps> = ({
  onUpload,
  existingPhotos = [],
  maxPhotos = 10,
  maxSizeMB = 5,
  isUploading = false,
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): boolean => {
    // Validar tamaño
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setError(`El archivo ${file.name} excede el tamaño máximo de ${maxSizeMB}MB`);
      return false;
    }

    // Validar tipo
    if (!file.type.startsWith('image/')) {
      setError(`El archivo ${file.name} no es una imagen válida`);
      return false;
    }

    return true;
  };

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = Array.from(event.target.files || []);

    if (selectedFiles.length + files.length > maxPhotos) {
      setError(`No puedes subir más de ${maxPhotos} fotos`);
      return;
    }

    const validFiles: File[] = [];
    const validPreviews: string[] = [];

    files.forEach((file) => {
      if (validateFile(file)) {
        validFiles.push(file);
        const reader = new FileReader();
        reader.onload = (e) => {
          const result = e.target?.result as string;
          validPreviews.push(result);
          if (validPreviews.length === validFiles.length) {
            setPreviews([...previews, ...validPreviews]);
          }
        };
        reader.readAsDataURL(file);
      }
    });

    setSelectedFiles([...selectedFiles, ...validFiles]);
  };

  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
    setPreviews(newPreviews);
    setError(null);
  };

  const handleUpload = () => {
    if (selectedFiles.length === 0) {
      setError('Selecciona al menos una foto');
      return;
    }
    onUpload(selectedFiles);
    setSelectedFiles([]);
    setPreviews([]);
  };

  const allPhotos = [...existingPhotos, ...previews];

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Subir Fotografías
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box display="flex" gap={2} mb={3}>
        <Button
          variant="outlined"
          component="label"
          startIcon={<CloudUpload />}
          disabled={isUploading}
        >
          Seleccionar Archivos
          <input
            ref={fileInputRef}
            type="file"
            hidden
            multiple
            accept="image/*"
            onChange={handleFileSelect}
          />
        </Button>

        <Button
          variant="outlined"
          component="label"
          startIcon={<PhotoCamera />}
          disabled={isUploading}
        >
          Usar Cámara
          <input
            ref={cameraInputRef}
            type="file"
            hidden
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
          />
        </Button>

        {selectedFiles.length > 0 && (
          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={isUploading}
          >
            {isUploading ? 'Subiendo...' : `Subir ${selectedFiles.length} foto(s)`}
          </Button>
        )}
      </Box>

      {allPhotos.length > 0 && (
        <Grid container spacing={2}>
          {allPhotos.map((photo, index) => (
            <Grid item xs={6} sm={4} md={3} key={index}>
              <Card>
                <Box position="relative">
                  <CardMedia
                    component="img"
                    height="200"
                    image={photo}
                    alt={`Foto ${index + 1}`}
                    sx={{ objectFit: 'cover' }}
                  />
                  {index >= existingPhotos.length && (
                    <IconButton
                      size="small"
                      onClick={() => removeFile(index - existingPhotos.length)}
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        bgcolor: 'error.main',
                        color: 'white',
                        '&:hover': { bgcolor: 'error.dark' },
                      }}
                    >
                      <Delete />
                    </IconButton>
                  )}
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {allPhotos.length === 0 && (
        <Box
          border="2px dashed"
          borderColor="grey.300"
          borderRadius={2}
          p={4}
          textAlign="center"
        >
          <Typography color="text.secondary">
            No hay fotos seleccionadas. Usa los botones arriba para agregar fotos.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

