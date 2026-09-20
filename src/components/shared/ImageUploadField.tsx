'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, Upload, Link2 } from 'lucide-react';

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  folder?: 'menu' | 'categories' | 'misc';
  label?: string;
}

export function ImageUploadField({
  value,
  onChange,
  folder = 'menu',
  label = 'Image',
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [mode, setMode] = useState<'upload' | 'url'>('upload');

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('folder', folder);
      const res = await fetch('/api/upload', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Upload failed');
      onChange(data.url);
      toast.success('Image uploaded');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        <div className="flex gap-1">
          <Button
            type="button"
            size="sm"
            variant={mode === 'upload' ? 'default' : 'outline'}
            onClick={() => setMode('upload')}
          >
            <Upload className="mr-1 h-3.5 w-3.5" /> Upload
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'url' ? 'default' : 'outline'}
            onClick={() => setMode('url')}
          >
            <Link2 className="mr-1 h-3.5 w-3.5" /> URL
          </Button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div className="rounded-xl border border-dashed border-border p-4">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" /> Choose image (max 5 MB)
              </>
            )}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            JPEG, PNG, WebP, or GIF — stored in Supabase Storage
          </p>
        </div>
      ) : (
        <Input
          placeholder="https://..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {value ? (
        <div className="relative mx-auto h-32 w-full max-w-xs overflow-hidden rounded-xl border border-white/10">
          <Image src={value} alt="Preview" fill className="object-cover" unoptimized />
        </div>
      ) : null}
    </div>
  );
}
