import type { RefObject } from 'react';
import { CircleCheck, X } from 'lucide-react';
import { Alert, AlertDescription, IconButton } from '@/src/design-system';
import type { PlanningReview } from '../lesson-plans/application-history';

export function PlanningReviewBanner({ review, availableCount, onEnd, headingRef }: {
  review: PlanningReview; availableCount: number; onEnd: () => void; headingRef: RefObject<HTMLDivElement | null>;
}) {
  return <div className="planning-review-banner ds-root" ref={headingRef} tabIndex={-1}>
    <Alert variant="info" density="compact" role="status">
      <AlertDescription><div className="planning-review-notice">
        <CircleCheck size={16} aria-hidden="true" />
        <span className="planning-review-copy">{review.classIds.length} {review.classIds.length === 1 ? 'class updated.' : 'classes updated.'}
          {availableCount < review.classIds.length && <span> · {review.classIds.length - availableCount} no longer available</span>}
        </span>
        <IconButton variant="ghost" size="mini" label="Close planning update" title="Close planning update" icon={<X />} onClick={onEnd} />
      </div></AlertDescription>
    </Alert>
  </div>;
}
