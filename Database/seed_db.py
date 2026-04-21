import sqlite3
import os
import random
import uuid
from datetime import datetime, timedelta

DB_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(DB_DIR, 'vision_stock.db')

def seed_db():
    print(f"开始向 {DB_PATH} 灌入大规模测试数据...")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 1. 扩充用户
    last_names = ["李", "王", "张", "刘", "陈", "杨", "赵", "黄", "周", "吴", "徐", "孙", "胡", "朱", "高", "林", "何", "郭", "马", "罗", "梁", "宋", "郑", "谢", "韩", "唐", "冯", "于", "董", "萧"]
    first_names = ["伟", "芳", "娜", "敏", "静", "秀英", "丽", "强", "磊", "军", "洋", "勇", "艳", "杰", "娟", "涛", "明", "超", "秀兰", "霞", "平", "刚", "桂英"]
    roles = ["仓管员 (Staff)", "访客 (Guest)"]
    
    users_data = []
    for _ in range(50):
        name = random.choice(last_names) + random.choice(first_names)
        role = random.choice(roles)
        status = random.choices(["活跃中", "已离职"], weights=[0.9, 0.1])[0]
        active = 1 if status == "活跃中" else 0
        users_data.append((name, role, status, active))
        
    cursor.executemany("INSERT INTO sys_users (name, role, status, is_active) VALUES (?, ?, ?, ?)", users_data)
    
    # 获取已有的分类
    cursor.execute("SELECT id, label FROM inv_categories")
    categories = cursor.fetchall()
    if not categories:
        print("未找到分类，请先运行 init_db.py")
        return

    cat_map = {label: cid for cid, label in categories}

    # 2. 生成大量主要物料 (约1000条)
    colors = [
        ("樱花粉", "#fddde6"), ("薄荷绿", "#e8f5e9"), ("暖阳橘", "#fbe9e7"), 
        ("香芋紫", "#f3e5f5"), ("奶酪黄", "#fff9c4"), ("冰川蓝", "#e3f2fd"),
        ("曜石黑", "#212121"), ("珍珠白", "#f5f5f5"), ("宝石红", "#b71c1c")
    ]
    
    material_types = [
        ("雪妃尔 5股牛奶棉", "毛线", "团", [5, 6, 8], [12, 15, 18]),
        ("2.6mm 融合软拼豆", "拼豆", "包", [2, 3], [5, 8]),
        ("高密度毛绒扭扭棒 30cm", "扭扭棒", "根", [0.1, 0.2], [0.5, 1.0]),
        ("马卡龙色亚克力珠 8mm", "拼豆", "包", [3, 4], [8, 10]),
        ("金属编织钩针套装", "工具", "套", [15, 20], [35, 45])
    ]
    
    materials_list = []
    material_ids = []
    
    cat_fallback = cat_map.get("毛线", 1)

    print("正在生成 物料主数据...")
    for i in range(1, 1001):
        mat_type = random.choice(material_types)
        color_name, color_hex = random.choice(colors)
        
        name = f"{mat_type[0]} - {color_name}"
        category_id = cat_map.get(mat_type[1], cat_fallback)
        sku = f"SKU-{(26000000 + i)}"
        purchase_price = round(random.uniform(mat_type[3][0], mat_type[3][1]), 2)
        retail_price = round(random.uniform(mat_type[4][0], mat_type[4][1]), 2)
        
        stock_value = random.randint(10, 5000)
        stock_status = "充足" if stock_value > 100 else ("低库存" if stock_value > 20 else "需补货")
        
        mat_id = f"mtr-{10000 + i}"
        material_ids.append(mat_id)
        
        materials_list.append((
            mat_id, name, category_id, sku, retail_price, purchase_price,
            "深圳总仓/A区" if random.random() > 0.5 else "义乌发货仓",
            color_hex, "标准工艺", "50g", "AI自动生成的大规模测试数据",
            stock_value, mat_type[2], "https://images.unsplash.com/photo-1620000617502-8610eb675841?w=400", stock_status
        ))

    cursor.executemany("""
        INSERT INTO inv_materials (
            id, name, category_id, sku, retail_price, purchase_price, origin, 
            color_hex, material_spec, weight_spec, note, stock_value, stock_unit, image_url, stock_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, materials_list)

    # 获取所有员工用来做操作记录
    cursor.execute("SELECT name FROM sys_users")
    all_users = [row[0] for row in cursor.fetchall()]

    # 3. 制造出入库流水脉冲 (约15000条, 过去30天内)
    print("正在生成 高频出入库与盘点流水...")
    now = datetime.now()
    events_data = []
    txn_id_counter = 1
    
    for _ in range(15000):
        mat_id = random.choice(material_ids)
        # 过去30天内随机时间
        days_ago = random.uniform(0, 30)
        event_time = now - timedelta(days=days_ago)
        
        operator = random.choice(all_users)
        
        # 决定类型
        event_type = random.choices(['inbound', 'outbound', 'stocktake_adj'], weights=[0.4, 0.5, 0.1])[0]
        
        if event_type == 'inbound':
            delta = random.randint(10, 500)
            reason = random.choice(["AI识别入库", "采购入库", "退货返库"])
            doc_no = f"RK-{event_time.strftime('%Y%m%d')}-{random.randint(1000,9999)}"
        elif event_type == 'outbound':
            delta = -random.randint(1, 100)
            reason = random.choice(["零售发货", "线下领用", "损耗销毁"])
            doc_no = f"CK-{event_time.strftime('%Y%m%d')}-{random.randint(1000,9999)}"
        else:
            delta = random.choices([random.randint(1, 20), -random.randint(1, 20)])[0]
            reason = "系统盘点盈亏"
            doc_no = f"PD-{event_time.strftime('%Y%m%d')}-{random.randint(1000,9999)}"
            
        events_data.append((
            mat_id, event_type, delta, doc_no, reason, operator, event_time.strftime("%Y-%m-%d %H:%M:%S")
        ))
        
    # 我们按时间排序流水，让数据在库里显得更真实
    events_data.sort(key=lambda x: x[6])
    cursor.executemany("""
        INSERT INTO txn_inventory_events (
            material_id, event_type, delta_value, doc_no, reason, operator, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
    """, events_data)

    # 4. 制造疯狂的 AI 识别记录 (约25000条, 过去7天内密集爆发)
    print("正在生成 AI 机器视觉高频推断历史...")
    ai_records = []
    
    for _ in range(25000):
        rec_id = f"ai-{uuid.uuid4().hex[:12]}"
        mat = random.choice(materials_list)
        sku = mat[3]  # SKU
        
        # 主要在近7天内大量爆发
        days_ago = random.uniform(0, 7)
        event_time = now - timedelta(days=days_ago)
        
        confidence = round(random.uniform(0.75, 0.9999), 4)
        if confidence < 0.85:
            status = 'warning'
            operator_mode = '人工介入'
        elif confidence < 0.80:
            status = 'error'
            operator_mode = '人工介入'
        else:
            status = 'success'
            operator_mode = '自动'
            
        processing_sec = round(random.uniform(0.015, 0.120), 3) # 15ms ~ 120ms
        quantity = random.randint(1, 5)
        
        # 20%的记录关联了流水记录(模拟识别后引发了入库)
        txn_id = None
        if random.random() < 0.2:
            txn_id = random.randint(1, len(events_data))
            
        ai_records.append((
            rec_id, "/assets/dummy-capture.jpg", sku, confidence, status, 
            processing_sec, quantity, operator_mode, event_time.strftime("%Y-%m-%d %H:%M:%S"), txn_id
        ))

    cursor.executemany("""
        INSERT INTO ai_recognition_records (
            id, capture_image, identified_sku, confidence, status, 
            processing_sec, quantity, operator_mode, timestamp, txn_event_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, ai_records)

    conn.commit()
    conn.close()
    
    print("--------------------------------------------------")
    print("已成功压入：")
    print(f"- {len(users_data)} 名新员工")
    print(f"- {len(materials_list)} 件独立 SKU 物料")
    print(f"- {len(events_data)} 条出入库/盘点操作流水")
    print(f"- {len(ai_records)} 条实时 AI 视觉高频识别日志")
    print("系统现在看起来非常繁忙且庞大。")

if __name__ == '__main__':
    seed_db()
