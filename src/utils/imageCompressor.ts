/**
 * Image compression utility for reducing file sizes while maintaining quality
 */

interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
  maxSizeMB?: number;
}

interface CompressedImageResult {
  file: File;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  width: number;
  height: number;
}

export class ImageCompressor {
  private static readonly DEFAULT_OPTIONS: Required<CompressionOptions> = {
    maxWidth: 1920,
    maxHeight: 1920,
    quality: 0.8,
    format: 'jpeg',
    maxSizeMB: 5 // Target size after compression
  };

  /**
   * Compress an image file
   */
  static async compressImage(
    file: File,
    options: CompressionOptions = {}
  ): Promise<CompressedImageResult> {
    const config = { ...this.DEFAULT_OPTIONS, ...options };
    
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const result = this.processImage(img, file, config);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Process the loaded image
   */
  private static processImage(
    img: HTMLImageElement,
    originalFile: File,
    options: Required<CompressionOptions>
  ): CompressedImageResult {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Could not get canvas context');
    }

    // Calculate new dimensions while maintaining aspect ratio
    const { width, height } = this.calculateDimensions(
      img.naturalWidth,
      img.naturalHeight,
      options.maxWidth,
      options.maxHeight
    );

    canvas.width = width;
    canvas.height = height;

    // Set high-quality rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Draw the image
    ctx.drawImage(img, 0, 0, width, height);

    // Convert to blob with compression
    const quality = this.determineQuality(originalFile.size, options);
    const mimeType = this.getMimeType(options.format);
    
    const dataUrl = canvas.toDataURL(mimeType, quality);
    const compressedFile = this.dataURLtoFile(dataUrl, originalFile.name, mimeType);

    // Clean up
    URL.revokeObjectURL(img.src);

    return {
      file: compressedFile,
      originalSize: originalFile.size,
      compressedSize: compressedFile.size,
      compressionRatio: originalFile.size / compressedFile.size,
      width,
      height
    };
  }

  /**
   * Calculate optimal dimensions maintaining aspect ratio
   */
  private static calculateDimensions(
    naturalWidth: number,
    naturalHeight: number,
    maxWidth: number,
    maxHeight: number
  ): { width: number; height: number } {
    let { width, height } = { width: naturalWidth, height: naturalHeight };

    // If image is smaller than max dimensions, keep original size
    if (width <= maxWidth && height <= maxHeight) {
      return { width, height };
    }

    // Calculate aspect ratio
    const aspectRatio = width / height;

    if (width > maxWidth) {
      width = maxWidth;
      height = width / aspectRatio;
    }

    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }

    return {
      width: Math.round(width),
      height: Math.round(height)
    };
  }

  /**
   * Determine optimal quality based on file size
   */
  private static determineQuality(
    originalSize: number,
    options: Required<CompressionOptions>
  ): number {
    const targetSizeBytes = options.maxSizeMB * 1024 * 1024;
    
    if (originalSize <= targetSizeBytes) {
      return options.quality;
    }

    // Reduce quality for larger files
    const ratio = targetSizeBytes / originalSize;
    return Math.max(0.3, Math.min(options.quality, ratio * 1.2));
  }

  /**
   * Get MIME type for format
   */
  private static getMimeType(format: 'jpeg' | 'png' | 'webp'): string {
    const mimeTypes = {
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp'
    };
    return mimeTypes[format];
  }

  /**
   * Convert data URL to File object
   */
  private static dataURLtoFile(dataUrl: string, filename: string, mimeType: string): File {
    const arr = dataUrl.split(',');
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    
    return new File([u8arr], filename, { type: mimeType });
  }

  /**
   * Compress multiple images
   */
  static async compressImages(
    files: File[],
    options: CompressionOptions = {}
  ): Promise<CompressedImageResult[]> {
    const results = await Promise.all(
      files.map(file => this.compressImage(file, options))
    );
    return results;
  }

  /**
   * Check if file is an image
   */
  static isImageFile(file: File): boolean {
    return file.type.startsWith('image/');
  }

  /**
   * Validate file size
   */
  static validateFileSize(file: File, maxSizeMB: number = 200): boolean {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return file.size <= maxSizeBytes;
  }

  /**
   * Format file size for display
   */
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
