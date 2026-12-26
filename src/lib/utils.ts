import { twMerge } from "tailwind-merge";
import { type ClassValue, clsx } from "clsx";
import { ReadonlyURLSearchParams } from "next/navigation";
import {
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInSeconds,
  setHours,
  setMinutes,
} from "date-fns";

import {
  ExtendedFolder,
  ExtendedSectionWithClassrooms,
  ExtendedSectionWithMemberships,
} from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function absoluteUrl(path: string) {
  if (typeof window !== "undefined") return path;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}${path}`;
  return `http://localhost:${process.env.PORT ?? 3000}${path}`;
}

export const createUrl = (
  pathname: string,
  params: URLSearchParams | ReadonlyURLSearchParams
) => {
  const paramsString = params.toString();
  const queryString = `${paramsString.length ? "?" : ""}${paramsString}`;

  return `${pathname}${queryString}`;
};

/** Adds `query` to the current params. Null and undefined values remove the key. */
export const mergeQuery = (
  pathname: string,
  current: URLSearchParams | ReadonlyURLSearchParams,
  query: Record<string, string | null | undefined>
) => {
  const params = new URLSearchParams(current.toString());

  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined) params.delete(key);
    else params.set(key, value);
  }

  return createUrl(pathname, params);
};

export function timeAgo(timestamp: Date) {
  const minutes = (Date.now() - new Date(timestamp).getTime()) / 60_000;

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${Math.floor(minutes)} min ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}hr ago`;

  const days = Math.floor(minutes / (60 * 24));

  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export function getShortenedText(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export const getSortedSectionsByOrder = (
  sections: ExtendedSectionWithClassrooms[] | ExtendedSectionWithMemberships[]
) => {
  return sections.sort((a, b) => b.order - a.order);
};

export const getSortedFoldersByOrder = (folders: ExtendedFolder[]) => {
  return folders.sort((a, b) => b.order - a.order);
};

export const getFilteredResponse = (text: string) => {
  const underscoreIndex = text.lastIndexOf("^^");
  const rawResult =
    underscoreIndex !== -1 ? text.substring(0, underscoreIndex) : text;

  const result = rawResult.replace("Question:", "");

  return result;
};

export const getSubmissionStatusFromQuery = (queryStatus: string | null) => {
  if (
    !queryStatus ||
    queryStatus.length === 0 ||
    queryStatus === "not-submitted"
  )
    return "pending";

  return queryStatus;
};

export function calculateDateDifference(start: Date, end: Date) {
  const daysDifference = differenceInDays(start, end);
  if (daysDifference !== 0) {
    if (daysDifference === 1) {
      return `${daysDifference} day`;
    }

    return `${daysDifference} days`;
  }

  const hoursDifference = differenceInHours(start, end);
  if (hoursDifference !== 0) {
    return `${hoursDifference} hours`;
  }

  const minutesDifference = differenceInMinutes(start, end);
  if (minutesDifference !== 0) {
    return `${minutesDifference} minutes`;
  }

  return `${differenceInSeconds(start, end)} seconds`;
}

export function setDateWithSameTime(toUpdateDate: Date, eventDate: Date) {
  toUpdateDate = setHours(toUpdateDate, eventDate.getHours());
  toUpdateDate = setMinutes(toUpdateDate, eventDate.getMinutes());

  return toUpdateDate;
}
