
CREATE DATABASE IF NOT EXISTS rugoma_global_tech_ltd;
USE rugoma_global_tech_ltd;

CREATE TABLE IF NOT EXISTS inventory_manager (
  inventorymanagerid INT          PRIMARY KEY AUTO_INCREMENT,
  username           VARCHAR(100) NOT NULL UNIQUE,
  password           VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  productcode INT          PRIMARY KEY,     
  productname VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS incomingproducts (
  incomingid  INT           PRIMARY KEY AUTO_INCREMENT,
  productcode INT           NOT NULL,
  datetime    DATETIME      NOT NULL,
  quantity    INT           NOT NULL,
  unityprice  DECIMAL(10,2) NOT NULL,
  totalprice  DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (productcode) REFERENCES products(productcode)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS outgoingproducts (
  outgoingid  INT           PRIMARY KEY AUTO_INCREMENT,
  productcode INT           NOT NULL,
  datetime    DATETIME      NOT NULL,
  quantity    INT           NOT NULL,
  unityprice  DECIMAL(10,2) NOT NULL,
  totalprice  DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (productcode) REFERENCES products(productcode)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

INSERT INTO inventory_manager (username, password)
VALUES (
  'admin',
  '$2b$10$mkt1RvjpzbVqhaXF3EaD8ejwgqgxQ6BTpPsooGQTkvAgW8V5MqNXy'
);

