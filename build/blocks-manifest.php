<?php
// This file is generated. Do not modify it manually.
return array(
	'easy-date-time' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-date-time',
		'version' => '1.1.1',
		'title' => 'Easy Date & Time',
		'category' => 'text',
		'icon' => 'calendar-alt',
		'description' => 'Display dates and times with flexible formatting options. Optionally connect to datetime meta fields.',
		'keywords' => array(
			'date',
			'time',
			'datetime',
			'calendar',
			'schedule'
		),
		'textdomain' => 'easy-architect',
		'usesContext' => array(
			'postType',
			'postId'
		),
		'attributes' => array(
			'datetime' => array(
				'type' => 'string',
				'default' => ''
			),
			'displayFormat' => array(
				'type' => 'string',
				'default' => 'datetime'
			),
			'customFormat' => array(
				'type' => 'string',
				'default' => ''
			),
			'showRelative' => array(
				'type' => 'boolean',
				'default' => false
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					'typography' => array(
						'lineHeight' => '1'
					)
				)
			),
			'connections' => array(
				'type' => 'object',
				'default' => array(
					'datetime' => array(
						'type' => 'datetime',
						'constraints' => array(
							'format' => 'Y-m-d H:i:s'
						)
					)
				)
			)
		),
		'supports' => array(
			'splitting' => true,
			'anchor' => true,
			'className' => false,
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			),
			'color' => array(
				'gradients' => true,
				'link' => true,
				'__experimentalDefaultControls' => array(
					'background' => true,
					'text' => true
				)
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'__experimentalDefaultControls' => array(
					'margin' => false,
					'padding' => false
				)
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'__experimentalFontFamily' => true,
				'__experimentalTextDecoration' => true,
				'__experimentalFontStyle' => true,
				'__experimentalFontWeight' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalTextTransform' => true,
				'__experimentalWritingMode' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true,
					'fontAppearance' => true
				)
			),
			'interactivity' => false,
			'lock' => false,
			'connections' => true
		),
		'example' => array(
			'attributes' => array(
				'datetime' => '2025-10-15T14:30:00',
				'displayFormat' => 'datetime'
			),
			'innerBlocks' => array(
				
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'easy-icon' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-icon',
		'version' => '1.1.1',
		'title' => 'Easy Icon',
		'category' => 'design',
		'description' => 'Icons that adapt to your content\'s meaning.',
		'textdomain' => 'easy-architect',
		'icon' => 'star-half',
		'usesContext' => array(
			'postType',
			'postId'
		),
		'example' => array(
			'attributes' => array(
				'icon' => 'star',
				'curvature' => -0.25,
				'repeat' => 5,
				'partialFill' => 3.5,
				'fillColor' => '#EEEEEE',
				'partialColor' => '#FFA500',
				'strokeColor' => '#000000',
				'iconSize' => '24px',
				'iconGap' => '2px',
				'strokeWidth' => '1px',
				'justifyContent' => 'center'
			),
			'viewportWidth' => 200,
			'innerBlocks' => array(
				
			)
		),
		'attributes' => array(
			'icon' => array(
				'type' => 'string',
				'default' => 'star'
			),
			'curvature' => array(
				'type' => 'number',
				'default' => 0.2
			),
			'repeat' => array(
				'type' => 'number',
				'default' => 5
			),
			'partialFill' => array(
				'type' => 'number',
				'default' => 2.5
			),
			'justifyContent' => array(
				'type' => 'string',
				'default' => 'flex-start'
			),
			'fillColor' => array(
				'type' => 'string'
			),
			'partialColor' => array(
				'type' => 'string'
			),
			'strokeColor' => array(
				'type' => 'string'
			),
			'iconSize' => array(
				'type' => 'string',
				'default' => '40px'
			),
			'iconGap' => array(
				'type' => 'string',
				'default' => '4px'
			),
			'strokeWidth' => array(
				'type' => 'string',
				'default' => '1px'
			),
			'processedPath' => array(
				'type' => 'string'
			),
			'viewBox' => array(
				'type' => 'string',
				'default' => '0 0 40 40'
			),
			'enableRating' => array(
				'type' => 'boolean',
				'default' => false
			),
			'displayAsText' => array(
				'type' => 'boolean',
				'default' => false
			),
			'displayFormat' => array(
				'type' => 'string',
				'default' => '%1$.1f of %2$d'
			),
			'instanceId' => array(
				'type' => 'number'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'connections' => array(
				'type' => 'object',
				'default' => array(
					'repeat' => array(
						'type' => 'number',
						'constraints' => array(
							'min' => 0,
							'max' => 100,
							'step' => 1,
							'mode' => 'clamp'
						)
					),
					'partialFill' => array(
						'type' => 'number',
						'constraints' => array(
							'min' => 0,
							'max' => 5,
							'step' => 0.1
						)
					)
				)
			)
		),
		'supports' => array(
			'interactivity' => true
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php',
		'viewScript' => array(
			'file:./view.js',
			'wp-i18n'
		)
	),
	'easy-image' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-image',
		'version' => '1.1.1',
		'title' => 'Easy Image',
		'category' => 'media',
		'description' => 'Insert an image to make a visual statement. Optionally connect to image meta fields.',
		'keywords' => array(
			'img',
			'photo',
			'picture'
		),
		'textdomain' => 'easy-architect',
		'icon' => 'format-image',
		'usesContext' => array(
			'allowResize',
			'imageCrop',
			'fixedHeight',
			'postId',
			'postType',
			'queryId'
		),
		'attributes' => array(
			'blob' => array(
				'type' => 'string'
			),
			'url' => array(
				'type' => 'string'
			),
			'alt' => array(
				'type' => 'string',
				'default' => ''
			),
			'caption' => array(
				'type' => 'string'
			),
			'showCaption' => array(
				'type' => 'boolean',
				'default' => false
			),
			'title' => array(
				'type' => 'string'
			),
			'href' => array(
				'type' => 'string'
			),
			'rel' => array(
				'type' => 'string'
			),
			'linkClass' => array(
				'type' => 'string'
			),
			'id' => array(
				'type' => 'integer'
			),
			'width' => array(
				'type' => 'string'
			),
			'height' => array(
				'type' => 'string'
			),
			'aspectRatio' => array(
				'type' => 'string'
			),
			'scale' => array(
				'type' => 'string'
			),
			'sizeSlug' => array(
				'type' => 'string'
			),
			'linkDestination' => array(
				'type' => 'string'
			),
			'linkTarget' => array(
				'type' => 'string'
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'connections' => array(
				'type' => 'object',
				'default' => array(
					'id' => array(
						'type' => 'image',
						'sync' => 'bidirectional',
						'constraints' => array(
							'allowedTypes' => array(
								'image'
							)
						)
					)
				)
			)
		),
		'supports' => array(
			'align' => array(
				'left',
				'center',
				'right',
				'wide',
				'full'
			),
			'anchor' => true,
			'color' => array(
				'text' => false,
				'background' => false
			),
			'filter' => array(
				'duotone' => true
			),
			'spacing' => array(
				'margin' => true
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'width' => true,
				'__experimentalSkipSerialization' => true,
				'__experimentalDefaultControls' => array(
					'color' => true,
					'radius' => true,
					'width' => true
				)
			),
			'shadow' => array(
				'__experimentalSkipSerialization' => true
			)
		),
		'selectors' => array(
			'border' => '.wp-block-easy-architect-easy-image img, .wp-block-easy-architect-easy-image .wp-block-easy-architect-easy-image__crop-area, .wp-block-easy-architect-easy-image .components-placeholder',
			'shadow' => '.wp-block-easy-architect-easy-image img, .wp-block-easy-architect-easy-image .wp-block-easy-architect-easy-image__crop-area, .wp-block-easy-architect-easy-image .components-placeholder',
			'filter' => array(
				'duotone' => '.wp-block-easy-architect-easy-image img, .wp-block-easy-architect-easy-image .components-placeholder'
			)
		),
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Default',
				'isDefault' => true
			),
			array(
				'name' => 'rounded',
				'label' => 'Rounded'
			)
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'easy-number' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-number',
		'version' => '1.1.1',
		'title' => 'Easy Number',
		'category' => 'text',
		'icon' => 'calculator',
		'description' => 'Displays numbers with flexible formatting options. Optionally connect to number meta fields.',
		'keywords' => array(
			'number',
			'value',
			'format'
		),
		'textdomain' => 'easy-architect',
		'usesContext' => array(
			'postType',
			'postId'
		),
		'attributes' => array(
			'number' => array(
				'type' => 'number',
				'default' => 0
			),
			'calculations' => array(
				'type' => 'array',
				'default' => array(
					
				)
			),
			'displayFormat' => array(
				'type' => 'string',
				'default' => 'raw'
			),
			'customFormat' => array(
				'type' => 'string',
				'default' => ''
			),
			'metadata' => array(
				'type' => 'object',
				'default' => array(
					
				)
			),
			'connections' => array(
				'type' => 'object',
				'default' => array(
					'number' => array(
						'type' => 'number',
						'constraints' => array(
							'min' => -100,
							'max' => 100,
							'step' => 0.01
						)
					)
				)
			),
			'style' => array(
				'type' => 'object',
				'default' => array(
					'typography' => array(
						'lineHeight' => '1'
					)
				)
			)
		),
		'supports' => array(
			'splitting' => true,
			'anchor' => true,
			'className' => false,
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true
			),
			'color' => array(
				'gradients' => true,
				'link' => true,
				'__experimentalDefaultControls' => array(
					'background' => true,
					'text' => true
				)
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'__experimentalDefaultControls' => array(
					'margin' => false,
					'padding' => false
				)
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'__experimentalFontFamily' => true,
				'__experimentalTextDecoration' => true,
				'__experimentalFontStyle' => true,
				'__experimentalFontWeight' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalTextTransform' => true,
				'__experimentalWritingMode' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true,
					'fontAppearance' => true
				)
			),
			'interactivity' => false,
			'lock' => false
		),
		'example' => array(
			'attributes' => array(
				'number' => 3.1415926535,
				'displayFormat' => 'raw'
			),
			'innerBlocks' => array(
				
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'meta' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/meta',
		'version' => '1.1.1',
		'title' => 'Easy Architect Meta',
		'category' => 'plugin',
		'description' => 'Custom meta field management for supported post types.',
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css'
	)
);
