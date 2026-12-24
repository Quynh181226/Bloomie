-- W-98: mỗi ngưỡng có một mức chung cho cả Bloomie, không đặt riêng từng nơi. Bảng chưa có dữ liệu.
ALTER TABLE identity.setting DROP CONSTRAINT setting_branch_id_fkey;
ALTER TABLE identity.setting RENAME COLUMN branch_id TO store_id;
ALTER TABLE identity.setting ADD FOREIGN KEY (store_id) REFERENCES identity.store (id);
