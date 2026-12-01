"use client";
import { ReactNode, useRef } from "react";

interface UploadMediaProps {
  children: ReactNode;
  accept?: string;
  onUpload: (formData: FormData) => void;
  onPreview?: (previewUrl: string, type: "image" | "video") => void;
  className?: string;
}

const UploadMedia: React.FC<UploadMediaProps> = ({
  children,
  accept = "image/*,video/*",
  onUpload,
  onPreview,
  className = "cursor-pointer",
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleClick = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    onUpload(formData);

    if (onPreview) {
      const previewUrl = URL.createObjectURL(file);
      const type = file.type.startsWith("video") ? "video" : "image";
      
      onPreview(previewUrl, type);
    }

    e.target.value = "";
  };

  return (
    <>
      <div onClick={handleClick} className={className}>
        {children}
      </div>

      <input
        key="upload-input"
        type="file"
        accept={accept}
        ref={inputRef}
        className="hidden"
        onChange={handleChange}
      />
    </>
  );
};

export default UploadMedia;
