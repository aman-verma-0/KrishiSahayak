import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
}

export default function FileUpload({ onFileSelect, selectedFile }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        alert('Please select an image smaller than 10MB');
        return;
      }

      onFileSelect(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveFile = () => {
    onFileSelect(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
      {!selectedFile && (
        <div 
          className="file-upload-area border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:bg-muted transition-colors"
          onClick={handleUploadClick}
          data-testid="file-upload-area"
        >
          <i className="fas fa-camera text-2xl text-muted-foreground mb-2 block"></i>
          <p className="text-sm font-medium">Upload crop/pest image for better diagnosis</p>
          <p className="text-xs text-muted-foreground">Tap to take photo or select from gallery</p>
          <input 
            ref={fileInputRef}
            type="file" 
            accept="image/*" 
            className="hidden" 
            onChange={handleFileSelect}
            capture="environment"
            data-testid="input-file"
          />
        </div>
      )}
      
      {selectedFile && previewUrl && (
        <div className="mt-3" data-testid="image-preview">
          <div className="relative inline-block">
            <img 
              src={previewUrl}
              alt="Uploaded crop image"
              className="rounded-lg max-w-full h-32 object-cover border border-border"
              data-testid="img-preview"
            />
            <Button
              size="sm"
              variant="destructive"
              className="absolute -top-2 -right-2 rounded-full w-6 h-6 p-0"
              onClick={handleRemoveFile}
              data-testid="button-remove-image"
            >
              <i className="fas fa-times text-xs"></i>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
          </p>
        </div>
      )}
    </div>
  );
}
