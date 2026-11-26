import { __ } from '@wordpress/i18n';

export const ICONS = {
	star: {
		label: __( 'Star', 'easy-architect' ),
		path: 'M 20 2 L 24 15 L 38 15 L 27 23 L 31 36 L 20 28 L 9 36 L 13 23 L 2 15 L 16 15 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: 0.2,
	},
	squareStar: {
		label: __( 'Square Star', 'easy-architect' ),
		path: 'M 26.679 0.979 L 35.872 7.658 L 29.193 16.851 L 40 20.362 L 36.489 31.169 L 25.682 27.658 L 25.682 39.021 L 14.318 39.021 L 14.318 27.658 L 3.511 31.169 L 0 20.362 L 10.807 16.851 L 4.128 7.658 L 13.321 0.979 L 20 10.172 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: -0.2,
	},
	heart: {
		label: __( 'Heart', 'easy-architect' ),
		path: 'M 20 36 L 16 32.8 L 0 18.4 L 2 4 L 15 4 L 20 8 L 25 4 L 38 4 L 40 18.4 L 24 32.8 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: -0.35,
	},
	triangle: {
		label: __( 'Triangle', 'easy-architect' ),
		path: 'M 20 5 L 27.5 17.5 L 35 30 L 20 25 L 5 30 L 12.5 17.5 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: 1,
	},
	diamond: {
		label: __( 'Diamond', 'easy-architect' ),
		path: 'M 20 5 L 30 15 L 20 10 L 35 20 L 30 25 L 20 35 L 10 25 L 20 30 L 5 20 L 10 15 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: 1,
	},
	square: {
		label: __( 'Square', 'easy-architect' ),
		path: 'M 0 0 L 20 10 L 40 0 L 30 20 L 40 40 L 20 30 L 0 40 L 10 20 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: 1,
	},
	arrow: {
		label: __( 'Arrow', 'easy-architect' ),
		path: 'M 5 15 L 15 15 L 15 10 L 30 20 L 15 30 L 15 25 L 5 25 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: -0.1,
	},
	doubleArrow: {
		label: __( 'Double Arrow', 'easy-architect' ),
		path: 'M 10 23.5 L 10 30 L 0 20 L 10 10 L 10 16.5 L 30 16.5 L 30 10 L 40 20 L 30 30 L 30 23.5 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: -0.25,
	},
	cross: {
		label: __( 'Cross', 'easy-architect' ),
		path: 'M 17 5 L 23 5 L 23 17 L 35 17 L 35 23 L 23 23 L 23 35 L 17 35 L 17 23 L 5 23 L 5 17 L 17 17 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: 0.33,
	},
	house: {
		label: __( 'House', 'easy-architect' ),
		path: 'M 20 5 L 35 18 L 35 35 L 25 35 L 25 25 L 15 25 L 15 35 L 5 35 L 5 18 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: -0.1,
	},
	hexagon: {
		label: __( 'Hexagon', 'easy-architect' ),
		path: 'M 20 30 L 12 40 L 0 28 L 10 20 L 0 12 L 12 0 L 20 10 L 28 0 L 40 12 L 30 20 L 40 28 L 28 40 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: 1,
	},
	sun: {
		label: __( 'Sun', 'easy-architect' ),
		path: 'M 20 0 L 23.416 10.515 L 30 7.265 L 28.944 14.531 L 40 14.531 L 31.056 21.029 L 36.18 26.287 L 28.944 27.528 L 32.361 38.042 L 23.416 31.544 L 20 38.042 L 16.584 31.544 L 7.639 38.042 L 11.056 27.528 L 3.82 26.287 L 8.944 21.029 L 0 14.531 L 11.056 14.531 L 10 7.265 L 16.584 10.515 Z',
		viewBox: '0 0 40 40',
		defaultCurvature: 0,
	},
};
