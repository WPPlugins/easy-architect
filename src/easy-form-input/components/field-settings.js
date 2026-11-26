import { __ } from '@wordpress/i18n';
import {
	PanelBody,
	ToggleControl,
	SelectControl,
	ColorPicker,
	BaseControl,
	__experimentalNumberControl as NumberControl,
	__experimentalInputControl as InputControl,
} from '@wordpress/components';

import { INPUT_ATTRIBUTES, ACCEPT_PRESETS } from '../constants';
import { SelectOptionsEditor } from './';

// ------------------------------------------------------------
// Component
// ------------------------------------------------------------
export default function FieldSettings( { attributes, setAttributes } ) {
	const {
		inputType,
		value,
		placeholder,
		required,
		checked,
		multiple,
		accept, // stored as comma-separated ids
		min,
		max,
		step,
		rows,
	} = attributes;

	const inputAttributes = INPUT_ATTRIBUTES[ inputType ];
	const showValueField =
		inputAttributes.includes( 'value' ) && inputType !== 'select';
	const showCheckboxHelp = inputType === 'checkbox';
	const showRadioHelp = inputType === 'radio';
	const showSelectHelp = inputType === 'select';

	// Helper functions
	const clean = ( v ) => ( v === '' || v === undefined ? undefined : v );

	// Convert stored CSV → array of ids
	const acceptIds = accept ? accept.split( ',' ) : [];

	return (
		<PanelBody title={ __( 'Field Settings', 'easy-architect' ) }>
			{ /* TYPE SELECTOR */ }
			<SelectControl
				__next40pxDefaultSize
				__nextHasNoMarginBottom
				label={ __( 'Type', 'easy-architect' ) }
				value={ inputType }
				options={ Object.keys( INPUT_ATTRIBUTES ).map( ( key ) => ( {
					label: key,
					value: key,
				} ) ) }
				onChange={ ( newType ) => {
					const cleaned = {};
					inputAttributes.forEach( ( attr ) => {
						cleaned[ attr ] = undefined;
					} );
					setAttributes( {
						inputType: newType,
						...cleaned,
					} );
				} }
				help={
					showRadioHelp
						? __(
								'To create a group of radio buttons, duplicate this radio block inside the same Field block.',
								'easy-architect'
						  )
						: showCheckboxHelp
						? __(
								'To create a group of checkboxes, duplicate this checkbox block inside the same Field block.',
								'easy-architect'
						  )
						: ''
				}
			/>

			{ /* VALUE */ }
			{ showValueField &&
				( inputType === 'color' ? (
					<ColorPicker
						color={ value || '#000000' }
						onChange={ ( v ) => setAttributes( { value: v } ) }
						enableAlpha={ false }
					/>
				) : (
					<InputControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __( 'Value', 'easy-architect' ) }
						value={ value }
						onChange={ ( v ) =>
							setAttributes( { value: clean( v ) } )
						}
						placeholder={
							showCheckboxHelp || showRadioHelp ? 'on' : ''
						}
						help={
							showRadioHelp
								? __(
										'This value is submitted when the user selects this radio button. If left empty, it defaults to "on". To display text next to the button, add a normal paragraph block. (Field blocks support only one label.)',
										'easy-architect'
								  )
								: showCheckboxHelp
								? __(
										'This value is sent when the user checks this checkbox. If left empty, it defaults to "on". To display text next to the checkbox, add a normal paragraph block. (Field blocks support only one label.)',
										'easy-architect'
								  )
								: ''
						}
					/>
				) ) }

			{ /* PLACEHOLDER */ }
			{ inputAttributes.includes( 'placeholder' ) && (
				<InputControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Placeholder', 'easy-architect' ) }
					value={ placeholder }
					onChange={ ( v ) =>
						setAttributes( { placeholder: clean( v ) } )
					}
				/>
			) }

			{ /* REQUIRED */ }
			{ inputAttributes.includes( 'required' ) && (
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __( 'Required', 'easy-architect' ) }
					checked={ !! required }
					onChange={ ( v ) => setAttributes( { required: v } ) }
					help={
						showSelectHelp
							? __(
									"If required is enabled, the first option will be treated as 'no value selected.'",
									'easy-architect'
							  )
							: ''
					}
				/>
			) }

			{ /* CHECKED (checkbox, radio) */ }
			{ inputAttributes.includes( 'checked' ) && (
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __( 'Checked by default', 'easy-architect' ) }
					checked={ !! checked }
					onChange={ ( v ) => setAttributes( { checked: v } ) }
				/>
			) }

			{ /* MULTIPLE */ }
			{ inputAttributes.includes( 'multiple' ) && (
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __( 'Allow multiple', 'easy-architect' ) }
					checked={ !! multiple }
					onChange={ ( v ) => setAttributes( { multiple: v } ) }
				/>
			) }

			{ /* ACCEPT */ }
			{ inputAttributes.includes( 'accept' ) && (
				<BaseControl
					__nextHasNoMarginBottom
					label={ __( 'Accept File Types', 'easy-architect' ) }
					help={
						acceptIds.length === 0 ? (
							<span className="components-form-token-field__help is-error">
								{ __(
									'⚠ All file types are allowed. This may be unsafe. Select at least one file type.',
									'easy-architect'
								) }
							</span>
						) : (
							''
						)
					}
				>
					{ ACCEPT_PRESETS.map( ( p, index ) => {
						const isChecked = acceptIds.includes( p.id );

						return (
							<ToggleControl
								key={ p.id }
								__nextHasNoMarginBottom
								style={ {
									marginTop: index === 0 ? '8px' : '4px',
								} }
								label={ p.label }
								checked={ isChecked }
								onChange={ ( checked ) => {
									let ids = new Set( acceptIds );

									if ( checked ) ids.add( p.id );
									else ids.delete( p.id );

									const idList = [ ...ids ];

									setAttributes( {
										accept: idList.join( ',' ), // stored as ids
									} );
								} }
							/>
						);
					} ) }
				</BaseControl>
			) }

			{ /* MIN */ }
			{ inputAttributes.includes( 'min' ) && (
				<NumberControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Min', 'easy-architect' ) }
					value={ min }
					onChange={ ( v ) => setAttributes( { min: clean( v ) } ) }
				/>
			) }

			{ /* MAX */ }
			{ inputAttributes.includes( 'max' ) && (
				<NumberControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Max', 'easy-architect' ) }
					value={ max }
					onChange={ ( v ) => setAttributes( { max: clean( v ) } ) }
				/>
			) }

			{ /* STEP */ }
			{ inputAttributes.includes( 'step' ) && (
				<NumberControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Step', 'easy-architect' ) }
					value={ step }
					min={ 0 }
					onChange={ ( v ) => setAttributes( { step: clean( v ) } ) }
				/>
			) }

			{ /* ROWS */ }
			{ inputAttributes.includes( 'rows' ) && (
				<NumberControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					label={ __( 'Rows', 'easy-architect' ) }
					value={ rows }
					min={ 0 }
					max={ 50 }
					step={ 1 }
					onChange={ ( v ) => setAttributes( { rows: clean( v ) } ) }
				/>
			) }

			{ /* SELECT OPTIONS EDITOR */ }
			{ inputType === 'select' && (
				<SelectOptionsEditor
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }
		</PanelBody>
	);
}
