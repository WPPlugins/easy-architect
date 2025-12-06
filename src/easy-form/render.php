<?php
/**
 * Easy Forms Block - Server-side render
 * 
 * @param array    $attributes Block attributes
 * @param string   $content    Block content
 * @param WP_Block $block      Block instance
 */

if (!defined('ABSPATH')) {
    exit;
}

(function() use ($attributes, $block, $content) {

    $efs = EAAR_Helpers::get('efs', 'int', 0);
    $fid = EAAR_Helpers::get('fid', 'key', '');

    // Get block attributes
    $form_id    = $attributes['formId'] ?? 'easy-form-fallback';
    $form_name  = !empty($attributes['name']) ? $attributes['name'] : __('Contact Form', 'easy-architect');
    $email      = sanitize_email($attributes['email'] ?? '');
    $collect_spam = $attributes['collectSpam'] ?? false;

    // Determine spam email
    $spam_email = !empty($attributes['spamEmail'])
        ? sanitize_email($attributes['spamEmail'])
        : null;

    if ($collect_spam && empty($spam_email)) {
        $domain = wp_parse_url(home_url(), PHP_URL_HOST);
        $spam_email = 'spam@' . $domain;
    }
    ?>

    <form <?php echo get_block_wrapper_attributes([ // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- get_block_wrapper_attributes() is already escaped.
        'action' => esc_url(admin_url('admin-post.php')),
        'method' => 'post',
        'enctype' => 'multipart/form-data',
        'id' => esc_attr($form_id),
        'novalidate' => 'novalidate',
    ]); ?>>

        <?php wp_nonce_field('easy_form_submit', '_easy_form_nonce'); ?>

        <input type="hidden" name="action" value="easy_form_submit">
        <input type="hidden" name="_email" value="<?php echo esc_attr(EAAR_Easy_Form::encrypt($email, wp_salt())); ?>">
        <input type="hidden" name="_fid" value="<?php echo esc_attr($form_id); ?>">
        <input type="hidden" name="_fname" value="<?php echo esc_attr($form_name); ?>">

        <?php if ($collect_spam): ?>
            <input type="hidden" name="_collect_spam"
                value="<?php echo esc_attr(EAAR_Easy_Form::encrypt($spam_email, wp_salt())); ?>">
        <?php endif; ?>

        <input type="checkbox" id="_web-swipe" name="_web-swipe" value="1"
            tabindex="-1" autocomplete="off" required />

        <?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- $content is already escaped. ?>

        <?php if ($efs === 1 && $fid === $form_id): ?>
            <div class="easy-form-message easy-form-success">
                <?php echo esc_html__('Your message has been sent successfully!', 'easy-architect'); ?>
            </div>
        <?php endif; ?>

        <?php if ($efs === 2 && $fid === $form_id): ?>
            <div class="easy-form-message easy-form-error">
                <?php echo esc_html__('There was an error submitting the form. Please try again.', 'easy-architect'); ?>
            </div>
        <?php endif; ?>

        <?php if ($efs === 3 && $fid === $form_id): ?>
            <div class="easy-form-message easy-form-error">
                <?php echo esc_html__('Form setup error: Please specify a valid recipient email address in the Easy Form block settings.', 'easy-architect'); ?>
            </div>
        <?php endif; ?>

    </form>

<?php
})();