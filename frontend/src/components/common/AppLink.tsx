"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";

type Props = ComponentProps<typeof NextLink>;

/**
 * Drop-in replacement for next/link that loads a page ahead only when the learner reaches for it.
 *
 * next/link fetches every page whose link is on screen, so one page view used to send ten or more
 * requests for pages nobody opened (half of all our CDN requests). Here the fetch starts when the
 * pointer moves onto the link or a finger touches it. The anchor and its href are unchanged, so
 * crawlers, new tabs and keyboard use work as before. An explicit `prefetch` prop still wins.
 */
export default function AppLink({ prefetch, onMouseEnter, onTouchStart, ...props }: Props) {
  const [reached, setReached] = useState(false);
  return (
    <NextLink
      {...props}
      prefetch={prefetch !== undefined ? prefetch : reached ? null : false}
      onMouseEnter={(event) => {
        setReached(true);
        onMouseEnter?.(event);
      }}
      onTouchStart={(event) => {
        setReached(true);
        onTouchStart?.(event);
      }}
    />
  );
}
