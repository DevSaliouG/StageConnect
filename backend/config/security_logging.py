import logging

logger = logging.getLogger('security')


def log_auth_event(event, username, ip, success=True, **extra):
    logger.info(
        'event=%s username=%s ip=%s success=%s %s',
        event,
        username,
        ip,
        success,
        ' '.join(f'{k}={v}' for k, v in extra.items()),
    )


def log_access_event(event, user_id, resource, **extra):
    logger.info(
        'event=%s user_id=%s resource=%s %s',
        event,
        user_id,
        resource,
        ' '.join(f'{k}={v}' for k, v in extra.items()),
    )


def log_admin_event(event, admin_id, target, **extra):
    logger.warning(
        'event=%s admin_id=%s target=%s %s',
        event,
        admin_id,
        target,
        ' '.join(f'{k}={v}' for k, v in extra.items()),
    )
