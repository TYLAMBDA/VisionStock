class AppError(Exception):
    def __init__(
        self,
        code: str,
        status_code: int,
        message: str,
        *,
        error_type: str = 'business_error',
        details=None,
        field_errors=None,
    ):
        self.code = code
        self.status_code = status_code
        self.message = message
        self.error_type = error_type
        self.details = details
        self.field_errors = field_errors
        super().__init__(message)
