/**
 * PathHelper - A utility class for manipulating SVG paths
 * 
 * Provides functionality to parse SVG paths, apply curvature transformations,
 * and scale paths to fit specific dimensions. Specializes in morphing geometric
 * shapes through smooth transitions.
 */
class PathHelper {
    /**
     * Initialize PathHelper with an SVG path string
     * @param {string} path - SVG path string (e.g., "M 20 5 L 30 15 Z")
     */
    constructor(path) {
        this.path = path;
        this.pts = this.parsePath(path);
        this.n = this.pts.length;
    }

    // ===== PATH PARSING & UTILITIES =====

    /**
     * Get point at index with circular wrapping
     * @param {number} idx - Point index (can be negative or > length)
     * @returns {Object} Point object with x, y coordinates
     */
    getPoint(idx) {
        return this.pts[((idx % this.n) + this.n) % this.n];
    }

    /**
     * Parse simple SVG path string into array of points
     * @param {string} path - SVG path string containing M and L commands
     * @returns {Array} Array of {x, y} point objects
     */
    parsePath(path) {
        const matches = path.match(/([ML])\s*([\d.-]+)\s*([\d.-]+)/g);
        if (!matches) return [];
        return matches.map(cmd => {
            const [, , x, y] = cmd.match(/([ML])\s*([\d.-]+)\s*([\d.-]+)/);
            return { x: parseFloat(x), y: parseFloat(y) };
        });
    }

    // ===== VERTEX ANALYSIS =====

    /**
     * Determine if a vertex is convex, concave, or collinear
     * @param {number} idx - Vertex index to analyze
     * @returns {number} 1 = convex, -1 = concave, 0 = collinear
     */
    getVertexType(idx) {
        const prev = this.getPoint(idx - 1);
        const curr = this.getPoint(idx);
        const next = this.getPoint(idx + 1);
        
        // Calculate cross product to determine vertex type
        const dx1 = curr.x - prev.x;
        const dy1 = curr.y - prev.y;
        const dx2 = next.x - curr.x;
        const dy2 = next.y - curr.y;
        const cross = dx1 * dy2 - dy1 * dx2;
        
        if (cross > 0) return 1;    // convex
        if (cross < 0) return -1;   // concave
        return 0;                   // collinear
    }

    
    // ===== POINT MOVEMENT =====

    /**
     * Move a point toward the midpoint of its neighbors
     * @param {number} pointIndex - Index of point to move
     * @param {number} amount - Movement amount (0 = no change, 1 = fully to midpoint)
     * @returns {Object} New point coordinates {x, y}
     */
    movePointTowardMidpoint(pointIndex, amount = 0) {
        const curr = this.getPoint(pointIndex);
        const prev = this.getPoint(pointIndex - 1);
        const next = this.getPoint(pointIndex + 1);
        
        // Calculate midpoint between prev and next
        const midX = (prev.x + next.x) / 2;
        const midY = (prev.y + next.y) / 2;
        
        // Move current point toward midpoint by amount
        const newX = curr.x + (midX - curr.x) * amount;
        const newY = curr.y + (midY - curr.y) * amount;
        
        return { x: newX, y: newY };
    }

    /**
     * Calculate Bezier handles for smooth curves using vector splitting
     * @param {Object} newPoint - The moved point {x, y}
     * @param {Object} prev - Previous point {x, y}
     * @param {Object} next - Next point {x, y}
     * @param {number} curvature - Curvature intensity
     * @returns {Object} Handle coordinates {handle1: {x, y}, handle2: {x, y}}
     */
    calculateHandlesFromVector(newPoint, prev, next, curvature) {
        // Create vector from prev to next (skipping current point)
        const vectorX = next.x - prev.x;
        const vectorY = next.y - prev.y;
        
        // Split vector in half
        const halfVectorX = vectorX / 2;
        const halfVectorY = vectorY / 2;
        
        // Vector 1: First half (for handle2 of this point)
        const vector1X = halfVectorX;
        const vector1Y = halfVectorY;
        
        // Vector 2: Second half, rotated 180° (for handle1 of next point)
        const vector2X = -halfVectorX;  // 180° rotation
        const vector2Y = -halfVectorY;
        
        // Calculate handles starting at point, extending by curvature amount
        const handle1X = newPoint.x + vector2X * Math.abs(curvature);
        const handle1Y = newPoint.y + vector2Y * Math.abs(curvature);
        
        const handle2X = newPoint.x + vector1X * Math.abs(curvature);
        const handle2Y = newPoint.y + vector1Y * Math.abs(curvature);
        
        return {
            handle1: { x: handle1X, y: handle1Y },
            handle2: { x: handle2X, y: handle2Y }
        };
    }

    // ===== MAIN TRANSFORMATION METHOD =====

    /**
     * Apply curvature transformation to the path
     * 
     * This is the main method that morphs geometric shapes by:
     * 1. Moving specific vertices toward their neighbor midpoints
     * 2. Creating smooth Bezier curves with calculated handles
     * 3. Building a new SVG path with cubic curves
     * 
     * @param {number} curvature - Transformation intensity (-1 to 1) standard, more extreme values produce more extreme results... :)
     *   - Negative values: Smooth concave vertices (e.g., star inner points)
     *   - Positive values: Smooth convex vertices (e.g., star outer points)
     *   - 0: No transformation (original shape)
     * @returns {string} Transformed SVG path string
     */
    smoothCorners(curvature = 0) {
        // Early returns for edge cases
        if (curvature === 0) {
            return this.path;
        }
        if (this.n < 3) return this.path;

        // Process all points and determine transformations
        const processedPoints = [];
        
        for (let i = 0; i < this.n; i++) {
            const curr = this.getPoint(i);
            const prev = this.getPoint(i - 1);
            const next = this.getPoint(i + 1);
            const vertexType = this.getVertexType(i);
            
            // Determine if this vertex should be moved based on its type and curvature direction
            const shouldMove = (curvature > 0 && vertexType < 0) || (curvature < 0 && vertexType > 0);

            if (shouldMove) {
                // Move point toward midpoint and calculate smooth handles
                const newPoint = this.movePointTowardMidpoint(i, Math.abs(curvature));
                const handles = this.calculateHandlesFromVector(newPoint, prev, next, curvature);
                
                processedPoints.push({
                    point: newPoint,
                    handle1: handles.handle1,
                    handle2: handles.handle2,
                    useCurve: true
                });
            } else {
                // Keep original point with handles at same position (creates straight line effect)
                processedPoints.push({
                    point: curr,
                    handle1: curr,
                    handle2: curr,
                    useCurve: false
                });
            }
        }
        
        // Build SVG path string with cubic Bezier curves
        let newPath = `M ${processedPoints[0].point.x.toFixed(2)} ${processedPoints[0].point.y.toFixed(2)}`;

        // Connect all points with curves
        for (let i = 1; i < processedPoints.length; i++) {
            const current = processedPoints[i];
            const previous = processedPoints[i - 1];
            
            // Always use cubic curves for consistency
            newPath += ` C ${previous.handle2.x.toFixed(2)} ${previous.handle2.y.toFixed(2)} ${current.handle1.x.toFixed(2)} ${current.handle1.y.toFixed(2)} ${current.point.x.toFixed(2)} ${current.point.y.toFixed(2)}`;
        }

        // Close the path with a curve from last point back to first
        const firstPoint = processedPoints[0];
        const lastPoint = processedPoints[processedPoints.length - 1];
        newPath += ` C ${lastPoint.handle2.x.toFixed(2)} ${lastPoint.handle2.y.toFixed(2)} ${firstPoint.handle1.x.toFixed(2)} ${firstPoint.handle1.y.toFixed(2)} ${firstPoint.point.x.toFixed(2)} ${firstPoint.point.y.toFixed(2)} Z`;

        return newPath;
    }
}

export { PathHelper };
