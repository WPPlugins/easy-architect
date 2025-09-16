import { useState, useEffect } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

/**
 * Shared hook - fetch image data by imageId
 * @param {integer} imageId - imageId and metadata
 */
export const useImageData = (imageId) => {
    const [imageData, setImageData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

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
    }, [imageId]);

    return { imageData, isLoading, error };
};