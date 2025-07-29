import { __ } from '@wordpress/i18n';
import {
    BaseControl,
    Button,
    __experimentalHStack as HStack,
} from '@wordpress/components';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';

export default function ImageSelect({ label, value, onChange }) {
    // Get the current imageObj from the editor store
    const { imageObj } =
            useSelect( ( select ) => ( {
                imageObj: select('core').getMedia(value),
    }), [value]);

    return (
        <BaseControl
            __nextHasNoMarginBottom
            label={label}
        >
            <div className="editor-meta-image">
                <MediaUploadCheck>
                    <MediaUpload
                        onSelect={ (media) => onChange(media.id) }
                        allowedTypes={['image']}
                        modalClass="editor-meta-image__media-modal"
                        render={ ( { open } ) => (
							<div className="editor-meta-image__container">
                                <Button
                                    __next40pxDefaultSize
                                    className={
                                        !imageObj
                                            ? 'editor-meta-image__toggle'
                                            : 'editor-meta-image__preview'
                                    }
                                    onClick={ open }
                                >
                                    { !!imageObj && (
                                        <img
                                            className="editor-meta-image__preview-image"
                                            src={ imageObj?.sizes?.medium?.url || imageObj?.source_url }
                                            alt={ imageObj?.alt || '' }
                                        />
                                    )}
                                    { !imageObj && (
                                        __('Set image', 'easy-architect')
                                    )}
                                </Button>
                                
								{ !!imageObj && (
									<HStack
										className={ 'editor-meta-image__actions' }
									>
										<Button
											__next40pxDefaultSize
											className="editor-meta-image__action"
											onClick={ open }
										>
											{ __( 'Replace', 'easy-architect' ) }
										</Button>
										<Button
											__next40pxDefaultSize
											className="editor-meta-image__action"
                                            onClick={() => onChange(null)}
										>
											{ __( 'Remove', 'easy-architect' ) }
										</Button>
									</HStack>
								) }
							</div>
						) }
                    />
                </MediaUploadCheck>
			</div>
        </BaseControl>
    );
}
