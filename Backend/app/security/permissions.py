ROLE_ALIASES = {
    'admin': 'SystemAdmin',
    'systemadmin': 'SystemAdmin',
    'system_admin': 'SystemAdmin',
    'operator': 'WarehouseManager',
    'warehousemanager': 'WarehouseManager',
    'warehouse_manager': 'WarehouseManager',
    'outboundoperator': 'OutboundOperator',
    'outbound_operator': 'OutboundOperator',
    'stocktakeoperator': 'StocktakeOperator',
    'stocktake_operator': 'StocktakeOperator',
    'viewer': 'ReadOnlyAnalyst',
    'readonlyanalyst': 'ReadOnlyAnalyst',
    'managerviewer': 'ReadOnlyAnalyst',
}

ROLE_PERMISSIONS = {
    'SystemAdmin': {
        'recognition.task.create',
        'recognition.result.view',
        'recognition.model.metrics.view',
        'recognition.result.correct',
        'recognition.result.confirm',
        'product.create',
        'product.unknown.resolve',
        'inventory.view',
        'inventory.transaction.view',
        'stock.inbound.commit',
        'stock.outbound.commit',
        'stocktake.create',
        'stocktake.diff.confirm',
        'system.threshold.update',
        'alert.view',
        'alert.handle',
        'trace.view',
        'trace.view_sensitive',
        'audit.view',
        'audit.export',
        'analytics.view',
        'analytics.export',
        'analytics.report.view',
        'analytics.report.export',
        'analytics.replenishment.view',
        'iam.user.manage',
        'iam.role.manage',
        'system.config.manage',
    },
    'WarehouseManager': {
        'recognition.task.create',
        'recognition.result.view',
        'recognition.model.metrics.view',
        'recognition.result.correct',
        'recognition.result.confirm',
        'product.create',
        'product.unknown.resolve',
        'inventory.view',
        'inventory.transaction.view',
        'stock.inbound.commit',
        'stock.outbound.commit',
        'stocktake.create',
        'stocktake.diff.confirm',
        'alert.view',
        'alert.handle',
        'trace.view',
        'audit.view',
        'analytics.view',
        'analytics.report.view',
        'analytics.replenishment.view',
    },
    'OutboundOperator': {
        'recognition.task.create',
        'recognition.result.view',
        'inventory.view',
        'inventory.transaction.view',
        'stock.outbound.commit',
        'alert.view',
        'trace.view',
        'analytics.view',
        'analytics.report.view',
        'analytics.replenishment.view',
    },
    'StocktakeOperator': {
        'recognition.task.create',
        'recognition.result.view',
        'inventory.view',
        'inventory.transaction.view',
        'alert.view',
        'stocktake.create',
        'stocktake.diff.confirm',
        'trace.view',
        'analytics.view',
        'analytics.report.view',
        'analytics.replenishment.view',
    },
    'ReadOnlyAnalyst': {
        'recognition.result.view',
        'recognition.model.metrics.view',
        'inventory.view',
        'inventory.transaction.view',
        'alert.view',
        'trace.view',
        'analytics.view',
        'analytics.report.view',
        'analytics.replenishment.view',
    },
}

SENSITIVE_PERMISSION_TAG = {
    'recognition.result.correct': 'sensitive_recognition_correction',
    'product.unknown.resolve': 'sensitive_unknown_resolution',
    'system.threshold.update': 'sensitive_threshold_change',
    'alert.handle': 'sensitive_alert_close',
    'iam.role.manage': 'sensitive_role_change',
    'system.config.manage': 'sensitive_system_config_change',
}


def normalize_role(role: str) -> str:
    return ROLE_ALIASES.get((role or '').replace('-', '').replace(' ', '').lower(), 'ReadOnlyAnalyst')


def has_permission(role: str, permission_code: str) -> bool:
    role_name = normalize_role(role)
    return permission_code in ROLE_PERMISSIONS.get(role_name, set())


def sensitive_tag(permission_code: str) -> str | None:
    return SENSITIVE_PERMISSION_TAG.get(permission_code)
