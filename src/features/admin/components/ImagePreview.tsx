import { useEffect, useState } from 'react'
import { ImageOff, Image as ImageIcon } from 'lucide-react'
import { cx } from '../../../components/shared/cx'

type ImagePreviewProps = {
  url?: string | null
  file?: File | null
  alt?: string
  variant?: 'card' | 'thumb'
  className?: string
}

export function ImagePreview({
  url,
  file,
  alt = 'Product image',
  variant = 'card',
  className,
}: ImagePreviewProps) {
  const trimmedUrl = url?.trim() ?? ''
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!file) return
    let active = true
    const reader = new FileReader()
    reader.onload = () => {
      if (active && typeof reader.result === 'string') {
        setFileDataUrl(reader.result)
      }
    }
    reader.readAsDataURL(file)
    return () => {
      active = false
    }
  }, [file])

  const displaySrc = file ? fileDataUrl : trimmedUrl
  const hasValidImage = Boolean(displaySrc) && (Boolean(file) || failedUrl !== trimmedUrl)

  if (variant === 'thumb') {
    return (
      <div
        className={cx(
          'flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-primary-soft text-primary',
          className
        )}
      >
        {hasValidImage && displaySrc ? (
          <img
            key={displaySrc}
            src={displaySrc}
            alt={alt}
            onError={() => {
              if (!file) setFailedUrl(trimmedUrl)
            }}
            className="h-full w-full object-cover"
          />
        ) : (
          <ImageIcon className="h-4 w-4" aria-hidden />
        )}
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold text-foreground">Image Preview</p>
      <div
        className={cx(
          'flex min-h-36 flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-muted/40 p-4 text-center',
          className
        )}
      >
        {!displaySrc ? (
          <>
            <ImageIcon className="h-8 w-8 text-subtle-foreground" />
            <p className="mt-2 text-sm font-semibold text-foreground">
              No image selected
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Upload a JPG, PNG, or WebP image above to preview it here.
            </p>
          </>
        ) : !file && failedUrl === trimmedUrl ? (
          <>
            <ImageOff className="h-8 w-8 text-destructive" />
            <p className="mt-2 text-sm font-semibold text-foreground">
              Could not load image preview
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Upload a new image file to replace it.
            </p>
          </>
        ) : (
          <img
            key={displaySrc}
            src={displaySrc}
            alt={alt}
            onError={() => {
              if (!file) setFailedUrl(trimmedUrl)
            }}
            className="max-h-40 w-auto rounded-xl object-contain"
          />
        )}
      </div>
    </div>
  )
}