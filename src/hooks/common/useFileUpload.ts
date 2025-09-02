import { useState, useCallback } from 'react';
import { FILE_CONFIG } from '@/constants/ui';

interface FileUploadOptions {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  onError?: (error: string) => void;
}

interface FileUploadResult {
  files: File[];
  isUploading: boolean;
  error: string | null;
  uploadFiles: (files: FileList | File[]) => void;
  clearFiles: () => void;
  removeFile: (index: number) => void;
}

export const useFileUpload = (options: FileUploadOptions = {}): FileUploadResult => {
  const {
    accept = FILE_CONFIG.ACCEPT_TYPES,
    multiple = false,
    maxSize = FILE_CONFIG.MAX_FILE_SIZE,
    maxFiles = FILE_CONFIG.MAX_FILES,
    onError,
  } = options;

  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback(
    (file: File): string | null => {
      // 检查文件大小
      if (file.size > maxSize) {
        return `文件 ${file.name} 太大，最大允许 ${maxSize / 1024 / 1024}MB`;
      }

      // 检查文件类型
      if (accept !== '*/*' && !file.type.match(accept.replace('*/*', '.*'))) {
        return `文件 ${file.name} 类型不支持`;
      }

      return null;
    },
    [accept, maxSize]
  );

  const uploadFiles = useCallback(
    (fileList: FileList | File[]) => {
      setError(null);
      setIsUploading(true);

      try {
        const fileArray = Array.from(fileList);
        
        // 检查文件数量
        if (!multiple && fileArray.length > 1) {
          throw new Error('只能选择一个文件');
        }

        if (fileArray.length > maxFiles) {
          throw new Error(`最多只能选择 ${maxFiles} 个文件`);
        }

        // 验证所有文件
        const errors: string[] = [];
        const validFiles: File[] = [];

        fileArray.forEach((file) => {
          const error = validateFile(file);
          if (error) {
            errors.push(error);
          } else {
            validFiles.push(file);
          }
        });

        if (errors.length > 0) {
          throw new Error(errors.join('\n'));
        }

        setFiles(validFiles);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : '文件上传失败';
        setError(errorMessage);
        onError?.(errorMessage);
      } finally {
        setIsUploading(false);
      }
    },
    [multiple, maxFiles, validateFile, onError]
  );

  const clearFiles = useCallback(() => {
    setFiles([]);
    setError(null);
  }, []);

  const removeFile = useCallback(
    (index: number) => {
      setFiles((prev) => prev.filter((_, i) => i !== index));
    },
    []
  );

  return {
    files,
    isUploading,
    error,
    uploadFiles,
    clearFiles,
    removeFile,
  };
};
