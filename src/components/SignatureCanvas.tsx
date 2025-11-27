import { useRef, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Paper,
} from '@mui/material';
import {
  Clear,
  Save,
} from '@mui/icons-material';
import SignaturePad from 'signature_pad';

interface SignatureCanvasProps {
  onSave: (signatureBase64: string) => void;
  existingSignature?: string;
  isSaving?: boolean;
}

export const SignatureCanvas: React.FC<SignatureCanvasProps> = ({
  onSave,
  existingSignature,
  isSaving = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const signaturePad = new SignaturePad(canvas, {
      backgroundColor: 'rgb(255, 255, 255)',
      penColor: 'rgb(0, 0, 0)',
    });

    signaturePadRef.current = signaturePad;

    // Si hay una firma existente, cargarla
    if (existingSignature) {
      signaturePad.fromDataURL(existingSignature);
      setIsEmpty(signaturePad.isEmpty());
    }

    // Ajustar tamaño del canvas
    const resizeCanvas = () => {
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      canvas.width = canvas.offsetWidth * ratio;
      canvas.height = canvas.offsetHeight * ratio;
      canvas.getContext('2d')?.scale(ratio, ratio);
      signaturePad.clear();
      if (existingSignature) {
        signaturePad.fromDataURL(existingSignature);
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    signaturePad.addEventListener('beginStroke', () => {
      setIsEmpty(false);
    });

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      signaturePad.clear();
    };
  }, [existingSignature]);

  const handleClear = () => {
    signaturePadRef.current?.clear();
    setIsEmpty(true);
  };

  const handleSave = () => {
    if (!signaturePadRef.current || signaturePadRef.current.isEmpty()) {
      return;
    }

    const dataURL = signaturePadRef.current.toDataURL('image/png');
    onSave(dataURL);
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Firma del Cliente
        </Typography>

        <Paper
          variant="outlined"
          sx={{
            p: 2,
            mb: 2,
            bgcolor: 'grey.50',
          }}
        >
          <Box
            component="canvas"
            ref={canvasRef}
            sx={{
              width: '100%',
              height: '300px',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              cursor: 'crosshair',
              touchAction: 'none',
            }}
          />
        </Paper>

        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            startIcon={<Clear />}
            onClick={handleClear}
            disabled={isEmpty || isSaving}
            fullWidth
          >
            Limpiar
          </Button>
          <Button
            variant="contained"
            startIcon={<Save />}
            onClick={handleSave}
            disabled={isEmpty || isSaving}
            fullWidth
          >
            {isSaving ? 'Guardando...' : 'Guardar Firma'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

