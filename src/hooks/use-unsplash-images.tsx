import { toast } from "sonner";

export type UnsplashImage = {
  id: string;
  alt: string;
  imageUrl: string;
  creatorName: string;
  creatorLink: string;
};

const UNSPLASH_ACCESS_KEY = process.env.NEXT_PUBLIC_UNSPLASH_ACCESS_KEY;

const searchUnsplash = async (query: string): Promise<UnsplashImage[]> => {
  if (!UNSPLASH_ACCESS_KEY) {
    throw new Error("Unsplash access key is not defined.");
  }

  const params = new URLSearchParams({
    query,
    client_id: UNSPLASH_ACCESS_KEY,
    page: "1",
    per_page: "32",
    orientation: "landscape",
  });

  const response = await fetch(
    `https://api.unsplash.com/search/photos?${params}`,
  );

  if (!response.ok) throw new Error(`Unsplash returned ${response.status}`);

  const { results } = await response.json();

  return results.map((image: any) => ({
    id: image.id,
    alt: image.alt_description ?? "",
    imageUrl: image.urls.regular,
    creatorName: [image.user.first_name, image.user.last_name]
      .filter(Boolean)
      .join(" "),
    creatorLink: image.user.links.html,
  }));
};

export const useUnsplashImages = () => {
  const getUnsplashPhotos = async (query?: string) => {
    try {
      return await searchUnsplash(query || "london");
    } catch (error) {
      toast.error("Unable to connect to Unsplash APIs.");
      return [];
    }
  };

  //gets a single random image from unsplash based on the provided query
  const getSingleUnsplashCoverImage = async (query?: string) => {
    try {
      const images = await searchUnsplash(query || "random");

      return images[Math.floor(Math.random() * images.length)]?.imageUrl;
    } catch (error) {
      toast.error("Unable to connect to Unsplash APIs.");
    }
  };

  return { getUnsplashPhotos, getSingleUnsplashCoverImage };
};
