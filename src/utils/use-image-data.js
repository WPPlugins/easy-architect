import { useState, useEffect, useRef } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

/**
 * Shared hook - fetch image data by imageId
 * @param {integer} imageId - imageId and metadata
 */
export const useImageData = (imageId) => {
    const [imageData, setImageData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    // Listen for postMessage from media modal
    useEffect(() => {
        const handler = (event) => {
            if (event.data?.type === 'eaar:attachment-updated') {
                const updatedId = event.data.id;
                if (Number(updatedId) === Number(imageId)) {
                    setRefreshKey((k) => k + 1);
                }
            }
        };
        window.addEventListener('message', handler);
        return () => window.removeEventListener('message', handler);
    }, [imageId]);
    // Re-fetch when global flag toggles (set by media-modal-object-position.js savePosition)

    useEffect(() => {
        if (!imageId || imageId <= 0) {
            setImageData(null);
            setError(null);
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        apiFetch({ path: `/wp/v2/media/${imageId}` })
            .then((data) => {
                setImageData(data);
                setIsLoading(false);
            })
            .catch((err) => {
                setError(err);
                setImageData(null);
                setIsLoading(false);
            });
    }, [imageId, refreshKey]);

    return { imageData, isLoading, error };
};