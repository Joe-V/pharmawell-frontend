import { useState } from 'react'
import { ImageOff, Image as ImageIcon } from 'lucide-react'
import { cx } from '../shared/cx'

type ImagePreviewProps = {
  url?: string | null
  alt?: string
  variant?: 'card' | 'thumb'
  className?: string
}

export function ImagePreview({
  url,
  alt = 'Product image',
  variant = 'card',
  className,
}: ImagePreviewProps) {
  const trimmedUrl = url?.trim() ?? ''
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  const hasValidImage = Boolean(trimmedUrl) && failedUrl !== trimmedUrl

  if (variant === 'thumb') {
    return (
      <div
        className={cx(
          'flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-primary-soft text-primary',
          className,
        )}
      >
        {hasValidImage ? (
          <img
            key={trimmedUrl}
            src={trimmedUrl}
            alt={alt}
            onError={() => setFailedUrl(trimmedUrl)}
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
          className,
        )}
      >
        {!trimmedUrl ? (
          <>
            <ImageIcon className="h-8 w-8 text-subtle-foreground" />
            <p className="mt-2 text-sm font-semibold text-foreground">No image to preview</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Enter an image URL above to see a preview here.
            </p>
          </>
        ) : failedUrl === trimmedUrl ? (
          <>
            <ImageOff className="h-8 w-8 text-destructive" />
            <p className="mt-2 text-sm font-semibold text-foreground">
              Could not load image preview
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Check that the URL points directly to a valid image.
            </p>
          </>
        ) : (
          <img
            key={trimmedUrl}
            src={trimmedUrl}
            alt={alt}
            onError={() => setFailedUrl(trimmedUrl)}
            className="max-h-40 w-auto rounded-xl object-contain"
          />
        )}
      </div>
    </div>
  )
}