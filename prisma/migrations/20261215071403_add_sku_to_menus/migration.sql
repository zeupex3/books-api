-- CreateTable
CREATE TABLE `menus` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `sku` VARCHAR(20) NOT NULL,
    `category` VARCHAR(30) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `spicyLevel` INTEGER NOT NULL,

    UNIQUE INDEX `menus_sku_key`(`sku`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
