import { Loader2, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import UploadMedia from "@/components/upload-media";
import { Button } from "@/components/ui/button";
import { uploadCompanyFileAction } from "../action/action";
import type { IUploadedFile } from "../types";

interface Props {
    companyId: number;
    label: string;
    accept?: string;
    disabled?: boolean;
    onUploaded: (file: IUploadedFile) => void;
}

/** Envia o arquivo da empresa e devolve o endereço salvo. */
export function UploadButton({ companyId, label, accept, disabled, onUploaded }: Props) {
    const [uploading, setUploading] = useState(false);

    const handleUpload = async (data: FormData) => {
        setUploading(true);
        try {
            onUploaded(await uploadCompanyFileAction(companyId, data));
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Não foi possível enviar o arquivo.");
        } finally {
            setUploading(false);
        }
    };

    const blocked = uploading || disabled;
    return (
        <UploadMedia
            accept={accept}
            onUpload={(data) => void handleUpload(data)}
            className={blocked ? "pointer-events-none" : "cursor-pointer"}
        >
            <Button type="button" variant="outline" className="gap-2" disabled={blocked}>
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? "Enviando..." : label}
            </Button>
        </UploadMedia>
    );
}
