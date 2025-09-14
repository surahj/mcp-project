-- Sample data for Database Query Assistant demo
-- This populates the tables with realistic test data

-- Insert categories
INSERT INTO categories (name, description) VALUES
('Electronics', 'Electronic devices and gadgets'),
('Books', 'Physical and digital books'),
('Clothing', 'Apparel and fashion items'),
('Home & Garden', 'Home improvement and gardening supplies'),
('Sports', 'Sports equipment and accessories'),
('Toys', 'Toys and games for all ages');

-- Insert subcategories
INSERT INTO categories (name, description, parent_id) VALUES
('Smartphones', 'Mobile phones and accessories', 1),
('Laptops', 'Portable computers', 1),
('Fiction', 'Fiction books and novels', 2),
('Non-Fiction', 'Educational and informational books', 2),
('Men''s Clothing', 'Clothing for men', 3),
('Women''s Clothing', 'Clothing for women', 3);

-- Insert users
INSERT INTO users (email, name, created_at) VALUES
('john.doe@example.com', 'John Doe', '2024-01-15 10:30:00'),
('jane.smith@example.com', 'Jane Smith', '2024-01-20 14:22:00'),
('bob.johnson@example.com', 'Bob Johnson', '2024-02-01 09:15:00'),
('alice.brown@example.com', 'Alice Brown', '2024-02-05 16:45:00'),
('charlie.davis@example.com', 'Charlie Davis', '2024-02-10 11:30:00'),
('diana.wilson@example.com', 'Diana Wilson', '2024-02-15 13:20:00'),
('eve.miller@example.com', 'Eve Miller', '2024-02-20 08:10:00'),
('frank.garcia@example.com', 'Frank Garcia', '2024-03-01 12:00:00'),
('grace.martinez@example.com', 'Grace Martinez', '2024-03-05 15:30:00'),
('henry.lopez@example.com', 'Henry Lopez', '2024-03-10 10:45:00');

-- Insert products
INSERT INTO products (name, description, price, category_id, stock_quantity) VALUES
-- Electronics
('iPhone 15 Pro', 'Latest Apple smartphone with advanced features', 999.99, 7, 50),
('Samsung Galaxy S24', 'Premium Android smartphone', 899.99, 7, 45),
('MacBook Air M3', 'Lightweight laptop with M3 chip', 1299.99, 8, 25),
('Dell XPS 13', 'Ultra-portable Windows laptop', 1099.99, 8, 30),
('AirPods Pro', 'Wireless noise-cancelling earbuds', 249.99, 1, 100),

-- Books
('The Great Gatsby', 'Classic American novel by F. Scott Fitzgerald', 12.99, 9, 200),
('Atomic Habits', 'Self-help book about building good habits', 18.99, 10, 150),
('The Psychology of Money', 'Financial wisdom and investing insights', 16.99, 10, 180),
('Project Hail Mary', 'Science fiction novel by Andy Weir', 15.99, 9, 120),
('Educated', 'Memoir by Tara Westover', 14.99, 10, 90),

-- Clothing
('Men''s Cotton T-Shirt', 'Comfortable cotton t-shirt', 19.99, 11, 500),
('Women''s Denim Jeans', 'Classic blue denim jeans', 59.99, 12, 200),
('Men''s Business Shirt', 'Professional dress shirt', 39.99, 11, 150),
('Women''s Summer Dress', 'Light and airy summer dress', 49.99, 12, 100),
('Unisex Hoodie', 'Warm and comfortable hoodie', 45.99, 3, 300),

-- Home & Garden
('Coffee Maker', 'Programmable drip coffee maker', 79.99, 4, 75),
('Garden Tool Set', 'Complete set of gardening tools', 89.99, 4, 40),
('Throw Pillows Set', 'Decorative pillows for living room', 34.99, 4, 120),

-- Sports
('Yoga Mat', 'Non-slip exercise mat', 29.99, 5, 200),
('Basketball', 'Official size basketball', 24.99, 5, 80),
('Running Shoes', 'Lightweight running shoes', 119.99, 5, 60),

-- Toys
('LEGO City Set', 'Building blocks set for kids', 49.99, 6, 100),
('Board Game Collection', 'Classic family board games', 39.99, 6, 80);

-- Insert orders (spanning several months)
INSERT INTO orders (user_id, total_amount, status, order_date, shipped_date, delivered_date) VALUES
-- January orders
(1, 1249.98, 'delivered', '2024-01-16 11:00:00', '2024-01-17 09:00:00', '2024-01-19 14:30:00'),
(2, 59.99, 'delivered', '2024-01-22 15:30:00', '2024-01-23 10:00:00', '2024-01-25 16:00:00'),
(3, 199.97, 'delivered', '2024-01-28 09:45:00', '2024-01-29 08:30:00', '2024-01-31 13:15:00'),

-- February orders
(1, 89.99, 'delivered', '2024-02-03 14:20:00', '2024-02-04 11:00:00', '2024-02-06 15:45:00'),
(4, 1319.98, 'delivered', '2024-02-07 10:15:00', '2024-02-08 09:30:00', '2024-02-10 12:00:00'),
(5, 45.98, 'delivered', '2024-02-12 16:30:00', '2024-02-13 08:00:00', '2024-02-15 14:20:00'),
(2, 249.99, 'delivered', '2024-02-18 12:45:00', '2024-02-19 10:30:00', '2024-02-21 16:15:00'),
(6, 159.96, 'shipped', '2024-02-25 11:00:00', '2024-02-26 09:15:00', NULL),

-- March orders
(7, 899.99, 'shipped', '2024-03-02 13:30:00', '2024-03-03 08:45:00', NULL),
(3, 119.99, 'completed', '2024-03-08 15:00:00', '2024-03-09 10:00:00', '2024-03-11 13:30:00'),
(8, 79.99, 'completed', '2024-03-12 09:30:00', '2024-03-13 11:15:00', '2024-03-15 14:45:00'),
(9, 234.97, 'processing', '2024-03-18 14:15:00', NULL, NULL),
(10, 64.98, 'pending', '2024-03-22 16:45:00', NULL, NULL),

-- Recent orders (current month)
(1, 49.99, 'pending', CURRENT_TIMESTAMP - INTERVAL '2 days', NULL, NULL),
(4, 179.98, 'processing', CURRENT_TIMESTAMP - INTERVAL '1 day', NULL, NULL);

-- Insert order items
INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price) VALUES
-- Order 1 (John Doe - Jan 16)
(1, 3, 1, 1299.99, 1299.99),  -- MacBook Air M3
(1, 6, 1, 12.99, 12.99),      -- The Great Gatsby

-- Order 2 (Jane Smith - Jan 22)
(2, 12, 1, 59.99, 59.99),     -- Women's Denim Jeans

-- Order 3 (Bob Johnson - Jan 28)
(3, 11, 2, 19.99, 39.98),     -- Men's Cotton T-Shirt x2
(3, 7, 1, 18.99, 18.99),      -- Atomic Habits
(3, 19, 1, 29.99, 29.99),     -- Yoga Mat

-- Order 4 (John Doe - Feb 3)
(4, 17, 1, 89.99, 89.99),     -- Garden Tool Set

-- Order 5 (Alice Brown - Feb 7)
(5, 4, 1, 1099.99, 1099.99),  -- Dell XPS 13
(5, 20, 1, 24.99, 24.99),     -- Basketball

-- Order 6 (Charlie Davis - Feb 12)
(6, 7, 1, 18.99, 18.99),      -- Atomic Habits
(6, 8, 1, 16.99, 16.99),      -- The Psychology of Money

-- Order 7 (Jane Smith - Feb 18)
(7, 5, 1, 249.99, 249.99),    -- AirPods Pro

-- Order 8 (Diana Wilson - Feb 25)
(8, 13, 1, 39.99, 39.99),     -- Men's Business Shirt
(8, 21, 1, 119.99, 119.99),   -- Running Shoes

-- Order 9 (Eve Miller - Mar 2)
(9, 2, 1, 899.99, 899.99),    -- Samsung Galaxy S24

-- Order 10 (Bob Johnson - Mar 8)
(10, 21, 1, 119.99, 119.99),  -- Running Shoes

-- Order 11 (Frank Garcia - Mar 12)
(11, 16, 1, 79.99, 79.99),    -- Coffee Maker

-- Order 12 (Grace Martinez - Mar 18)
(12, 14, 1, 49.99, 49.99),    -- Women's Summer Dress
(12, 18, 1, 34.99, 34.99),    -- Throw Pillows Set
(12, 22, 1, 49.99, 49.99),    -- LEGO City Set

-- Order 13 (Henry Lopez - Mar 22)
(13, 15, 1, 45.99, 45.99),    -- Unisex Hoodie
(13, 7, 1, 18.99, 18.99),     -- Atomic Habits

-- Order 14 (John Doe - Recent)
(14, 22, 1, 49.99, 49.99),    -- LEGO City Set

-- Order 15 (Alice Brown - Recent)
(15, 1, 1, 999.99, 999.99),   -- iPhone 15 Pro
(15, 15, 1, 45.99, 45.99);    -- Unisex Hoodie

-- Update product stock quantities based on sales
UPDATE products SET stock_quantity = stock_quantity - (
    SELECT COALESCE(SUM(oi.quantity), 0) 
    FROM order_items oi 
    JOIN orders o ON oi.order_id = o.id 
    WHERE oi.product_id = products.id 
    AND o.status IN ('completed', 'shipped', 'delivered', 'processing')
);

-- Create a read-only user for the MCP server (for production use)
-- CREATE USER mcp_readonly WITH PASSWORD 'secure_readonly_password';
-- GRANT CONNECT ON DATABASE dbassistant TO mcp_readonly;
-- GRANT USAGE ON SCHEMA public TO mcp_readonly;
-- GRANT SELECT ON ALL TABLES IN SCHEMA public TO mcp_readonly;
-- GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO mcp_readonly;
-- ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO mcp_readonly;
