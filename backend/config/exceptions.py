import logging
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status

logger = logging.getLogger('security')


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is None:
        logger.error(
            'unhandled_exception view=%s exc=%s',
            context.get('view'),
            exc,
            exc_info=True,
        )
        return Response(
            {'detail': 'Une erreur interne est survenue.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return response
