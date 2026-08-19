<?php
// This file is generated. Do not modify it manually.
return array(
	'button' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/button',
		'version' => '1.1.11',
		'title' => 'Button',
		'category' => 'design',
		'icon' => 'button',
		'description' => 'A customizable button with optional scroll-to functionality',
		'keywords' => array(
			'button',
			'link',
			'scroll',
			'navigate'
		),
		'attributes' => array(
			'url' => array(
				'type' => 'string',
				'default' => ''
			),
			'linkTarget' => array(
				'type' => 'string'
			),
			'rel' => array(
				'type' => 'string'
			),
			'enableScroll' => array(
				'type' => 'boolean',
				'default' => false
			),
			'scrollBehavior' => array(
				'type' => 'string',
				'default' => 'smooth'
			),
			'hoverEffect' => array(
				'type' => 'string',
				'default' => 'none'
			)
		),
		'supports' => array(
			'html' => false,
			'anchor' => true,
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
			'shadow' => true,
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'blockGap' => true,
				'__experimentalDefaultControls' => array(
					'padding' => true,
					'margin' => false,
					'blockGap' => true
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
					'fontAppearance' => true,
					'fontFamily' => true
				)
			),
			'layout' => array(
				'allowEditing' => true,
				'default' => array(
					'type' => 'flex',
					'justifyContent' => 'center',
					'flexWrap' => 'nowrap',
					'orientation' => 'horizontal'
				)
			)
		),
		'textdomain' => 'easy-architect',
		'parent' => array(
			'easy-architect/easy-buttons'
		),
		'example' => array(
			
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'viewScript' => 'file:./view.js'
	),
	'easy-accordion' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-accordion',
		'version' => '1.1.8',
		'title' => 'Easy Accordion',
		'category' => 'design',
		'icon' => 'archive',
		'description' => 'Accordion Block',
		'keywords' => array(
			'accordion',
			'faq'
		),
		'textdomain' => 'easy-architect',
		'allowedBlocks' => array(
			'core/group'
		),
		'attributes' => array(
			'animationSpeed' => array(
				'type' => 'integer',
				'default' => 400
			),
			'transitionTiming' => array(
				'type' => 'string',
				'default' => 'ease'
			),
			'activeIndex' => array(
				'type' => 'integer',
				'default' => null
			)
		),
		'supports' => array(
			'align' => array(
				'wide',
				'full'
			),
			'anchor' => true,
			'html' => false,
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
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'viewScript' => 'file:./view.js'
	),
	'easy-buttons' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-buttons',
		'version' => '1.1.11',
		'title' => 'Easy Buttons',
		'category' => 'design',
		'icon' => 'menu',
		'description' => 'A container for buttons with positioning options',
		'keywords' => array(
			'buttons',
			'navigation',
			'scroll',
			'bar'
		),
		'attributes' => array(
			'showAfter' => array(
				'type' => 'number',
				'default' => 0
			)
		),
		'styles' => array(
			array(
				'name' => 'standard',
				'label' => 'Standard',
				'isDefault' => true
			),
			array(
				'name' => 'fixed-bottom',
				'label' => 'Fixed Bottom'
			)
		),
		'supports' => array(
			'html' => false,
			'align' => array(
				'wide',
				'full'
			),
			'color' => array(
				'background' => true,
				'gradients' => true,
				'__experimentalDefaultControls' => array(
					'background' => true
				)
			),
			'spacing' => array(
				'margin' => false,
				'padding' => true,
				'blockGap' => true,
				'__experimentalDefaultControls' => array(
					'padding' => true,
					'blockGap' => true
				)
			),
			'layout' => array(
				'allowEditing' => true,
				'default' => array(
					'type' => 'flex',
					'justifyContent' => 'center',
					'flexWrap' => 'wrap',
					'orientation' => 'horizontal'
				)
			)
		),
		'allowedBlocks' => array(
			'easy-architect/button'
		),
		'textdomain' => 'easy-architect',
		'example' => array(
			
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'viewScript' => 'file:./view.js'
	),
	'easy-date-time' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-date-time',
		'version' => '1.1.9',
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
						'type' => 'datetime'
					)
				)
			)
		),
		'supports' => array(
			'anchor' => true,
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
	'easy-form' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-form',
		'version' => '1.0.0',
		'title' => 'Easy Form',
		'category' => 'widgets',
		'icon' => 'feedback',
		'description' => 'Add a Form Element.',
		'example' => array(
			
		),
		'attributes' => array(
			'formId' => array(
				'type' => 'string'
			),
			'name' => array(
				'type' => 'string',
				'default' => ''
			),
			'email' => array(
				'type' => 'string',
				'default' => ''
			),
			'collectSpam' => array(
				'type' => 'boolean',
				'default' => false
			),
			'spamEmail' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'supports' => array(
			'align' => array(
				'wide',
				'full'
			),
			'anchor' => true,
			'ariaLabel' => true,
			'html' => false,
			'background' => array(
				'backgroundImage' => true,
				'backgroundSize' => true,
				'__experimentalDefaultControls' => array(
					'backgroundImage' => true
				)
			),
			'color' => array(
				'gradients' => true,
				'heading' => true,
				'button' => true,
				'link' => true,
				'__experimentalDefaultControls' => array(
					'background' => true,
					'text' => true
				)
			),
			'shadow' => true,
			'spacing' => array(
				'margin' => array(
					'top',
					'bottom'
				),
				'padding' => true,
				'blockGap' => true,
				'__experimentalDefaultControls' => array(
					'padding' => true,
					'blockGap' => true
				)
			),
			'dimensions' => array(
				'minHeight' => true
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true,
				'__experimentalDefaultControls' => array(
					'color' => true,
					'radius' => true,
					'style' => true,
					'width' => true
				)
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalTextTransform' => true,
				'__experimentalTextDecoration' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			),
			'layout' => array(
				'default' => array(
					'type' => 'flex',
					'orientation' => 'vertical',
					'justifyContent' => 'stretch',
					'flexWrap' => 'nowrap'
				),
				'allowSizingOnChildren' => true,
				'allowSwitching' => false
			),
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Default',
				'isDefault' => true
			),
			array(
				'name' => 'display',
				'label' => 'Display'
			)
		),
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css',
		'viewScript' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'easy-form-field' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-form-field',
		'version' => '1.0.0',
		'title' => 'Field',
		'category' => 'widgets',
		'icon' => 'excerpt-view',
		'description' => 'Add a field with label and input to your Easy Form.',
		'example' => array(
			
		),
		'allowedBlocks' => array(
			'easy-architect/easy-form-label',
			'easy-architect/easy-form-input',
			'core/paragraph',
			'core/group'
		),
		'supports' => array(
			'anchor' => true,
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
			'shadow' => true,
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'blockGap' => true,
				'__experimentalDefaultControls' => array(
					'margin' => false,
					'padding' => true,
					'blockGap' => true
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
					'fontSize' => true
				)
			),
			'layout' => array(
				'default' => array(
					'type' => 'flex',
					'orientation' => 'vertical',
					'justifyContent' => 'stretch',
					'flexWrap' => 'nowrap'
				),
				'allowSizingOnChildren' => true,
				'allowSwitching' => false
			),
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js'
	),
	'easy-form-input' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-form-input',
		'version' => '1.0.0',
		'title' => 'Input',
		'category' => 'widgets',
		'icon' => 'button',
		'description' => 'Add an input to your Easy Form.',
		'example' => array(
			
		),
		'parent' => array(
			'easy-architect/easy-form-field',
			'easy-architect/easy-form'
		),
		'usesContext' => array(
			'fieldId',
			'label',
			'isInputGroup',
			'inputBlocks'
		),
		'attributes' => array(
			'inputType' => array(
				'type' => 'string',
				'default' => 'text'
			),
			'fieldId' => array(
				'type' => 'string',
				'default' => ''
			),
			'inputId' => array(
				'type' => 'string',
				'default' => ''
			),
			'label' => array(
				'type' => 'string'
			),
			'isInputGroup' => array(
				'type' => 'boolean'
			),
			'value' => array(
				'type' => array(
					'string',
					'array'
				)
			),
			'placeholder' => array(
				'type' => 'string'
			),
			'accept' => array(
				'type' => 'string'
			),
			'min' => array(
				'type' => 'string'
			),
			'max' => array(
				'type' => 'string'
			),
			'step' => array(
				'type' => 'string'
			),
			'rows' => array(
				'type' => 'string'
			),
			'required' => array(
				'type' => 'boolean'
			),
			'multiple' => array(
				'type' => 'boolean'
			),
			'checked' => array(
				'type' => 'boolean'
			),
			'options' => array(
				'type' => 'array'
			),
			'visibilityId' => array(
				'type' => 'string'
			),
			'visibilityValue' => array(
				'type' => 'string'
			)
		),
		'supports' => array(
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
			'html' => false,
			'shadow' => true,
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'__experimentalDefaultControls' => array(
					'margin' => false,
					'padding' => true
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
					'fontSize' => true
				)
			),
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css'
	),
	'easy-form-label' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-form-label',
		'version' => '1.0.0',
		'title' => 'Label',
		'category' => 'widgets',
		'icon' => 'text',
		'description' => 'Add a label to your Easy Form.',
		'example' => array(
			
		),
		'parent' => array(
			'easy-architect/easy-form-field'
		),
		'usesContext' => array(
			'fieldId',
			'required',
			'isInputGroup'
		),
		'attributes' => array(
			'content' => array(
				'type' => 'string',
				'default' => ''
			),
			'fieldId' => array(
				'type' => 'string'
			),
			'isInputGroup' => array(
				'type' => 'boolean'
			),
			'required' => array(
				'type' => 'boolean'
			)
		),
		'supports' => array(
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
			'shadow' => true,
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'__experimentalDefaultControls' => array(
					'margin' => false,
					'padding' => true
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
					'fontSize' => true
				)
			),
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js'
	),
	'easy-gallery' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-gallery',
		'version' => '1.2.6',
		'title' => 'Easy Gallery',
		'category' => 'media',
		'description' => 'Insert a Gallery to make a visual statement. Optionally connect to gallery meta fields.',
		'keywords' => array(
			'img',
			'photo',
			'picture',
			'gallery'
		),
		'textdomain' => 'easy-architect',
		'icon' => 'format-gallery',
		'allowedBlocks' => array(
			'easy-architect/easy-image'
		),
		'attributes' => array(
			'imageIds' => array(
				'type' => 'array',
				'items' => array(
					'type' => 'integer'
				),
				'default' => array(
					
				)
			),
			'connections' => array(
				'type' => 'object',
				'default' => array(
					'imageIds' => array(
						'type' => 'gallery'
					)
				)
			)
		),
		'supports' => array(
			'align' => array(
				'wide',
				'full'
			),
			'anchor' => true,
			'ariaLabel' => true,
			'html' => false,
			'color' => array(
				'gradients' => true,
				'heading' => true,
				'button' => true,
				'link' => true,
				'__experimentalDefaultControls' => array(
					'background' => true,
					'text' => true
				)
			),
			'shadow' => true,
			'spacing' => array(
				'margin' => array(
					'top',
					'bottom'
				),
				'padding' => true,
				'blockGap' => true,
				'__experimentalDefaultControls' => array(
					'padding' => true,
					'blockGap' => true
				)
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true,
				'__experimentalDefaultControls' => array(
					'color' => true,
					'radius' => true,
					'style' => true,
					'width' => true
				)
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalTextTransform' => true,
				'__experimentalTextDecoration' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			),
			'layout' => array(
				'allowSwitching' => false,
				'default' => array(
					'type' => 'grid'
				)
			)
		),
		'editorScript' => 'file:./index.js',
		'render' => 'file:./render.php'
	),
	'easy-glyph' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-glyph',
		'version' => '1.1.9',
		'title' => 'Easy Glyph',
		'category' => 'design',
		'icon' => 'translation',
		'description' => 'Pick a Glyph.',
		'keywords' => array(
			'fonts',
			'glyph',
			'icon',
			'character',
			'symbol'
		),
		'textdomain' => 'easy-architect',
		'attributes' => array(
			'glyph' => array(
				'type' => 'string',
				'default' => 'A'
			)
		),
		'supports' => array(
			'anchor' => true,
			'html' => false,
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
			'shadow' => true,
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
					'fontAppearance' => true,
					'fontFamily' => true
				)
			),
			'interactivity' => false,
			'lock' => false
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css'
	),
	'easy-icon' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-icon',
		'version' => '1.1.5',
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
	'easy-iframe-embed' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-iframe-embed',
		'version' => '1.1.12',
		'title' => 'Easy iFrame Embed',
		'category' => 'embed',
		'icon' => 'embed-generic',
		'description' => 'GDPR-compliant iframe wrapper for any external content',
		'keywords' => array(
			'iframe',
			'embed',
			'external',
			'gdpr',
			'dsgvo',
			'privacy'
		),
		'example' => array(
			
		),
		'attributes' => array(
			'url' => array(
				'type' => 'string',
				'default' => ''
			),
			'title' => array(
				'type' => 'string',
				'default' => ''
			),
			'thumbnailId' => array(
				'type' => 'integer',
				'default' => 0
			),
			'noticeText' => array(
				'type' => 'string',
				'default' => ''
			),
			'noticeUrl' => array(
				'type' => 'string',
				'default' => ''
			),
			'aspectRatio' => array(
				'type' => 'object'
			),
			'objectPosition' => array(
				'type' => 'object'
			),
			'fontSize' => array(
				'type' => 'string',
				'default' => 'medium'
			),
			'connections' => array(
				'type' => 'object',
				'default' => array(
					'thumbnailId' => array(
						'type' => 'image'
					)
				)
			)
		),
		'supports' => array(
			'align' => array(
				'wide',
				'full'
			),
			'color' => array(
				'background' => true,
				'gradients' => true,
				'text' => true,
				'link' => true
			),
			'spacing' => array(
				'margin' => true,
				'padding' => false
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
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'viewScript' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'easy-image' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-image',
		'version' => '1.1.5',
		'title' => 'Easy Image',
		'category' => 'media',
		'description' => 'Insert an image to make a visual statement. Optionally connect to image meta fields.',
		'keywords' => array(
			'img',
			'photo',
			'picture',
			'gallery'
		),
		'textdomain' => 'easy-architect',
		'icon' => 'cover-image',
		'allowedBlocks' => array(
			'easy-architect/image-display',
			'easy-architect/image-caption'
		),
		'usesContext' => array(
			'imageId'
		),
		'attributes' => array(
			'imageId' => array(
				'type' => 'integer'
			),
			'connections' => array(
				'type' => 'object',
				'default' => array(
					'imageId' => array(
						'type' => 'image'
					)
				)
			)
		),
		'supports' => array(
			'align' => array(
				'wide',
				'full'
			),
			'anchor' => true,
			'ariaLabel' => true,
			'html' => false,
			'color' => array(
				'gradients' => true,
				'__experimentalDefaultControls' => array(
					'background' => true,
					'text' => true
				)
			),
			'shadow' => true,
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true,
				'__experimentalDefaultControls' => array(
					'color' => true,
					'radius' => true,
					'style' => true,
					'width' => true
				)
			),
			'typography' => array(
				'fontSize' => true,
				'lineHeight' => true,
				'__experimentalFontFamily' => true,
				'__experimentalFontWeight' => true,
				'__experimentalFontStyle' => true,
				'__experimentalTextTransform' => true,
				'__experimentalTextDecoration' => true,
				'__experimentalLetterSpacing' => true,
				'__experimentalDefaultControls' => array(
					'fontSize' => true
				)
			)
		),
		'editorScript' => 'file:./index.js',
		'render' => 'file:./render.php'
	),
	'easy-number' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-number',
		'version' => '1.1.9',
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
	'easy-youtube-embed' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/easy-youtube-embed',
		'version' => '1.1.12',
		'title' => 'Easy YouTube Embed',
		'category' => 'embed',
		'icon' => 'video-alt2',
		'description' => 'GDPR-compliant YouTube video with local thumbnail caching',
		'keywords' => array(
			'youtube',
			'video',
			'gdpr',
			'dsgvo',
			'privacy',
			'embed'
		),
		'example' => array(
			
		),
		'attributes' => array(
			'videoId' => array(
				'type' => 'string',
				'default' => ''
			),
			'startTime' => array(
				'type' => 'number',
				'default' => 0
			),
			'related' => array(
				'type' => 'boolean',
				'default' => false
			),
			'noticeText' => array(
				'type' => 'string',
				'default' => ''
			),
			'noticeUrl' => array(
				'type' => 'string',
				'default' => ''
			),
			'fontSize' => array(
				'type' => 'string',
				'default' => 'medium'
			)
		),
		'supports' => array(
			'align' => array(
				'wide',
				'full'
			),
			'color' => array(
				'text' => true,
				'link' => true,
				'background' => false
			),
			'spacing' => array(
				'margin' => true,
				'padding' => false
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
			'interactivity' => array(
				'clientNavigation' => true
			)
		),
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'viewScript' => 'file:./view.js',
		'render' => 'file:./render.php'
	),
	'image-caption' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/image-caption',
		'version' => '1.1.5',
		'title' => 'Caption',
		'category' => 'media',
		'description' => 'Add a caption to your Easy Image.',
		'keywords' => array(
			'caption',
			'image',
			'picture'
		),
		'textdomain' => 'easy-architect',
		'icon' => 'text',
		'parent' => array(
			'easy-architect/easy-image',
			'easy-architect/overlay-container'
		),
		'usesContext' => array(
			'imageId'
		),
		'attributes' => array(
			'content' => array(
				'type' => 'string',
				'default' => ''
			),
			'source' => array(
				'type' => 'string',
				'default' => 'caption'
			),
			'metaKey' => array(
				'type' => 'string',
				'default' => ''
			)
		),
		'styles' => array(
			array(
				'name' => 'default',
				'label' => 'Standard',
				'isDefault' => true
			),
			array(
				'name' => 'overlay',
				'label' => 'Overlay'
			)
		),
		'example' => array(
			'attributes' => array(
				'content' => 'Beautiful mountain landscape',
				'source' => 'custom'
			)
		),
		'supports' => array(
			'align' => array(
				'wide',
				'full'
			),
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
			)
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./style-index.css',
		'render' => 'file:./render.php'
	),
	'image-display' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/image-display',
		'version' => '1.1.10',
		'title' => 'Image',
		'category' => 'media',
		'description' => 'Add an image to your Easy Image.',
		'keywords' => array(
			'img',
			'photo',
			'picture'
		),
		'textdomain' => 'easy-architect',
		'icon' => 'format-image',
		'parent' => array(
			'easy-architect/easy-image'
		),
		'allowedBlocks' => array(
			'easy-architect/overlay-container'
		),
		'usesContext' => array(
			'imageId'
		),
		'attributes' => array(
			'aspectRatio' => array(
				'type' => 'object'
			),
			'objectPosition' => array(
				'type' => 'object'
			),
			'linkData' => array(
				'type' => 'object'
			),
			'lightboxOptions' => array(
				'type' => 'object'
			)
		),
		'supports' => array(
			'align' => array(
				'wide',
				'full'
			),
			'anchor' => true,
			'ariaLabel' => true,
			'filter' => array(
				'duotone' => true
			),
			'html' => false,
			'shadow' => true,
			'spacing' => array(
				'margin' => array(
					'top',
					'bottom'
				),
				'padding' => true,
				'__experimentalDefaultControls' => array(
					'padding' => true
				)
			),
			'__experimentalBorder' => array(
				'color' => true,
				'radius' => true,
				'style' => true,
				'width' => true,
				'__experimentalDefaultControls' => array(
					'color' => true,
					'radius' => true,
					'style' => true,
					'width' => true
				)
			),
			'selectors' => array(
				'filter' => array(
					'duotone' => '.wp-block-easy-architect-image-display img'
				)
			)
		),
		'editorScript' => 'file:./index.js',
		'render' => 'file:./render.php'
	),
	'meta' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/meta',
		'version' => '1.1.5',
		'title' => 'Easy Architect Meta',
		'category' => 'plugin',
		'description' => 'Custom meta field management for supported post types.',
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css'
	),
	'object-position-hoc' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/object-position-hoc',
		'version' => '1.2.2',
		'title' => 'Easy Architect Object Position HOC',
		'category' => 'plugin',
		'description' => 'Attache object-position for all core/image blocks.',
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css'
	),
	'overlay-container' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/overlay-container',
		'version' => '1.2.1',
		'title' => 'Overlay Container',
		'category' => 'design',
		'description' => 'Add an overlay to your Image.',
		'keywords' => array(
			'overlay',
			'image',
			'picture'
		),
		'textdomain' => 'easy-architect',
		'parent' => array(
			'easy-architect/image-display'
		),
		'allowedBlocks' => array(
			'easy-architect/image-caption'
		),
		'attributes' => array(
			'blendMode' => array(
				'type' => 'string'
			),
			'opacity' => array(
				'type' => 'number'
			)
		),
		'example' => array(
			'innerBlocks' => array(
				array(
					'name' => 'easy-architect/image-caption',
					'attributes' => array(
						'content' => 'Beautiful landscape',
						'source' => 'custom'
					)
				)
			),
			'viewportWidth' => 400,
			'viewportHeight' => 400
		),
		'styles' => array(
			array(
				'name' => 'standard',
				'label' => 'Standard',
				'isDefault' => true
			),
			array(
				'name' => 'classic',
				'label' => 'Classic'
			),
			array(
				'name' => 'linear',
				'label' => 'Linear'
			),
			array(
				'name' => 'vignette',
				'label' => 'Vignette'
			)
		),
		'supports' => array(
			'background' => array(
				'backgroundImage' => true,
				'backgroundSize' => true,
				'__experimentalDefaultControls' => array(
					'backgroundImage' => true
				)
			),
			'color' => array(
				'background' => true,
				'gradients' => true
			),
			'html' => false,
			'layout' => array(
				'allowSizingOnChildren' => true,
				'allowJustification' => true,
				'allowVerticalAlignment' => true,
				'allowOrientation' => true,
				'default' => array(
					'type' => 'flex',
					'justifyContent' => 'left',
					'verticalAlignment' => 'bottom'
				)
			),
			'spacing' => array(
				'margin' => true,
				'padding' => true,
				'blockGap' => array(
					'__experimentalDefault' => '1.25em'
				),
				'__experimentalDefaultControls' => array(
					'blockGap' => true,
					'padding' => false,
					'margin' => false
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
			)
		),
		'editorScript' => 'file:./index.js',
		'editorStyle' => 'file:./index.css',
		'style' => 'file:./style-index.css'
	),
	'visibility-hoc' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'easy-architect/visibility-hoc',
		'version' => '1.2.1',
		'title' => 'Easy Architect Visibility HOC',
		'category' => 'plugin',
		'description' => 'Responsive visibility controls for all blocks.',
		'textdomain' => 'easy-architect',
		'editorScript' => 'file:./index.js'
	)
);
