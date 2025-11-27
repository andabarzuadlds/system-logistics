import { QRCodeSVG } from 'qrcode.react';

interface QRCodeProps {
  value: string;
  size?: number;
  level?: 'L' | 'M' | 'Q' | 'H';
}

export const QRCode: React.FC<QRCodeProps> = ({
  value,
  size = 200,
  level = 'M',
}) => {
  return (
    <QRCodeSVG
      value={value}
      size={size}
      level={level}
      includeMargin={true}
    />
  );
};

