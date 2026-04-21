from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', extra='ignore')

    env: str = 'development'
    host: str = '0.0.0.0'
    port: int = 8000
    database_url: str
    yolo_provider: str = 'local'
    default_low_stock_threshold: int = 5
    recover_stock_threshold: int = 5
    auto_confirm_threshold: float = 0.9
    manual_review_threshold: float = 0.8
    recognition_timeout_ms: int = 10000
    recognition_max_retries: int = 2
    recognition_dedup_window_ms: int = 1000


settings = Settings()
