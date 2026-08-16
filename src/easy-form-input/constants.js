import { __ } from '@wordpress/i18n';

export const INPUT_ATTRIBUTES = {
    // BASIC TEXT INPUTS
    text:     ['required', 'placeholder'],
    /* search:   ['required', 'placeholder'], */
    url:      ['required', 'placeholder'],
    tel:      ['required', 'placeholder'],
    password: ['required', 'placeholder'],
    email:    ['required', 'placeholder', 'multiple'],
    
    // CHECKBOX + RADIO
    checkbox: ['value', 'required', 'checked'],
    radio:    ['value', 'required', 'checked'],
    
    // NUMERIC / TIME INPUTS (NO VALUE)
    number:   ['required', 'min', 'max', 'step'],
    range:    ['required', 'min', 'max', 'step'],
    date:     ['required'],
    "datetime-local": ['required'],
    time:     ['required'],
    month:    ['required'],
    week:     ['required'],
    
    // COLOR PICKER (ALLOW VALUE #hex)
    color: ['value'],
    
    // FILE UPLOAD (Only one using accept)
    file: ['required', 'multiple', 'accept'],
    
    // Special case tags
    select: ['value', 'required', 'multiple', 'options'],
    textarea: ['required', 'placeholder', 'rows', 'cols'],

    // Sith value
    hidden: ['value'],
    reset: ['value'],
    submit: ['value'],
}


export const ACCEPT_PRESETS = [
    {
        id: 'images',
        label: __('Images (image/*)', 'easy-architect'),
        items: ['image/*'],
    },
    {
        id: 'pdf',
        label: __('PDF (.pdf)', 'easy-architect'),
        items: ['.pdf'],
    },
    {
        id: 'word',
        label: __('Word (.doc, .docx)', 'easy-architect'),
        items: ['.doc', '.docx'],
    },
    {
        id: 'excel',
        label: __('Excel (.xls, .xlsx)', 'easy-architect'),
        items: ['.xls', '.xlsx'],
    },
    {
        id: 'text',
        label: __('Text (.txt)', 'easy-architect'),
        items: ['.txt'],
    },
    {
        id: 'audio',
        label: __('Audio (audio/*)', 'easy-architect'),
        items: ['audio/*'],
    },
    {
        id: 'video',
        label: __('Video (video/*)', 'easy-architect'),
        items: ['video/*'],
    },
    {
        id: 'archive',
        label: __('Archives (.zip, .rar)', 'easy-architect'),
        items: ['.zip', '.rar'],
    },
];
