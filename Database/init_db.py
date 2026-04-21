import sqlite3
import os

DB_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(DB_DIR, 'vision_stock.db')

def init_db():
    print(f"初始化数据库: {DB_PATH}")
    
    # 强制 SQLite 启用 WAL 模式，提高并发情况下的读写性能
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    
    cursor = conn.cursor()

    # 1. 创建用户表
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS sys_users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(50) NOT NULL,
        role VARCHAR(30) NOT NULL,
        status VARCHAR(20) DEFAULT '活跃中',
        is_active BOOLEAN DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 2. 创建物料分类表
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS inv_categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        label VARCHAR(50) NOT NULL UNIQUE,
        icon_name VARCHAR(50),
        color_css VARCHAR(30),
        bg_css VARCHAR(30)
    );
    """)

    # 3. 创建物料主数据表
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS inv_materials (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        category_id INTEGER,
        sku VARCHAR(50) NOT NULL UNIQUE,
        retail_price DECIMAL(10,2) DEFAULT 0.00,
        purchase_price DECIMAL(10,2) DEFAULT 0.00,
        origin VARCHAR(100) DEFAULT '未知产地',
        color_hex VARCHAR(20) DEFAULT '#ffffff',
        material_spec VARCHAR(100) DEFAULT '无说明',
        weight_spec VARCHAR(50) DEFAULT '无说明',
        note TEXT,
        stock_value INTEGER NOT NULL DEFAULT 0,
        stock_unit VARCHAR(10) DEFAULT '个',
        image_url VARCHAR(255),
        stock_status VARCHAR(20) DEFAULT '充足',
        FOREIGN KEY (category_id) REFERENCES inv_categories(id) ON DELETE SET NULL
    );
    """)

    # 4. 创建库存流水表
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS txn_inventory_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        material_id VARCHAR(50) NOT NULL,
        event_type VARCHAR(20) NOT NULL,
        delta_value INTEGER NOT NULL,
        doc_no VARCHAR(50),
        reason VARCHAR(50),
        operator VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (material_id) REFERENCES inv_materials(id) ON DELETE CASCADE
    );
    """)

    # 5. 创建智能识别历史记录表
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS ai_recognition_records (
        id VARCHAR(50) PRIMARY KEY,
        capture_image VARCHAR(255),
        identified_sku VARCHAR(50),
        confidence DECIMAL(5,4),
        status VARCHAR(20) DEFAULT 'success',
        processing_sec DECIMAL(6,3),
        quantity INTEGER DEFAULT 0,
        operator_mode VARCHAR(20) DEFAULT '自动',
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        txn_event_id INTEGER,
        FOREIGN KEY (txn_event_id) REFERENCES txn_inventory_events(id) ON DELETE SET NULL
    );
    """)

    # 6. 创建系统配置表
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS cfg_settings (
        key VARCHAR(50) PRIMARY KEY,
        value VARCHAR(100) NOT NULL,
        description VARCHAR(255)
    );
    """)

    # 插入默认的测试数据，以便后续测试
    try:
        cursor.execute("INSERT INTO cfg_settings (key, value, description) VALUES ('low_stock_threshold', '20', '低库存警戒百分比')")
        
        cursor.execute("INSERT INTO sys_users (name, role, status, is_active) VALUES ('林晓云', '管理员 (Admin)', '活跃中', 1)")
        cursor.execute("INSERT INTO sys_users (name, role, status, is_active) VALUES ('周建国', '仓管员 (Staff)', '活跃中', 1)")

        cursor.execute("INSERT INTO inv_categories (label, icon_name, color_css, bg_css) VALUES ('毛线', 'Flower2', 'text-orange-500', 'bg-orange-500/20')")
        cursor.execute("INSERT INTO inv_categories (label, icon_name, color_css, bg_css) VALUES ('拼豆', 'Grid', 'text-yellow-500', 'bg-yellow-500/20')")
        cursor.execute("INSERT INTO inv_categories (label, icon_name, color_css, bg_css) VALUES ('扭扭棒', 'PenTool', 'text-pink-500', 'bg-pink-500/20')")
    except sqlite3.IntegrityError:
        # 重复插入则忽略
        pass
        
    conn.commit()
    conn.close()
    
    print("数据库建表与初始化完毕！")

if __name__ == '__main__':
    init_db()
