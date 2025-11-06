-- Verify new fields in database tables

-- 1. Check all columns in the 'user' table (including personalNumber)
SELECT column_name, data_type, character_maximum_length, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'user'
ORDER BY ordinal_position;

-- 2. Check all columns in the 'bike' table (including new fields)
SELECT column_name, data_type, character_maximum_length, numeric_precision, numeric_scale, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'bike'
ORDER BY ordinal_position;

-- 3. Specifically check for the new fields in 'user' table
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'user' 
  AND column_name = 'personalNumber';

-- 4. Specifically check for the new fields in 'bike' table
SELECT column_name, data_type, character_maximum_length, numeric_precision
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'bike' 
  AND column_name IN ('colour', 'serialNumber', 'purchaseValue', 'purchaseReceiptNumber', 'purchaseReceipt');

-- 5. Quick check: List all columns starting with 'purchase' or 'personal' or 'colour' or 'serial'
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND (
    column_name LIKE '%purchase%' 
    OR column_name LIKE '%personal%'
    OR column_name = 'colour'
    OR column_name = 'serialNumber'
  )
ORDER BY table_name, column_name;

