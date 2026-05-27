CREATE DATABASE IF NOT EXISTS ocp_learning_saas;
USE ocp_learning_saas;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'admin') DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS modules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS module_progress (
  user_id INT NOT NULL,
  module_id INT NOT NULL,
  progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, module_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  module_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
);

INSERT INTO modules (id, title, description) VALUES
(1, 'Module 1 - Java Basics and Data Types', 'Priority: High (Foundation). Covers program structure, variables, primitive types, wrappers, literals, type conversion, operators, boolean expressions, precedence, Math API, var inference, and exam traps.'),
(2, 'Module 2 - Strings, StringBuilder and Text Blocks', 'Priority: High. Covers string pool and immutability, string creation/comparison/methods, chaining, StringBuilder operations, text blocks, escape sequences, and OCP traps.'),
(3, 'Module 3 - Date and Time API', 'Priority: Medium-High. Covers LocalDate/LocalTime/LocalDateTime/Instant, Period/Duration, zones, parsing, formatting, calculations, immutability, and exam traps.'),
(4, 'Module 4 - Program Flow Control', 'Priority: High. Covers if/else, switch and switch expressions, loops, break/continue/labels, scope rules, and common OCP flow-control traps.'),
(5, 'Module 5 - Object-Oriented Programming', 'Priority: Very High. Covers classes/objects, constructors, lifecycle, fields/methods, initializers, encapsulation, immutability, inheritance, polymorphism, overriding/overloading, interfaces, records, sealed classes, enums, casting, Object class, and traps.'),
(6, 'Module 6 - Exception Handling', 'Priority: High. Covers exception hierarchy, checked vs unchecked exceptions, try/catch/finally/throw/throws, multi-catch, try-with-resources, custom exceptions, propagation, suppressed exceptions, and traps.'),
(7, 'Module 7 - Arrays and Collections', 'Priority: Very High. Covers arrays, Arrays utility, List/Set/Queue/Deque/Map families, operations, sorting, iteration, generics, immutable collections, and traps.'),
(8, 'Module 8 - Streams and Lambda Expressions', 'Priority: Very High. Covers functional interfaces, lambdas, method references, stream pipelines, intermediate/terminal ops, primitive streams, Optional, collectors, parallel streams, and traps.'),
(9, 'Module 9 - Packaging, Modules and Deployment', 'Priority: Medium. Covers packages/imports, module-info.java, requires/exports, services, modular JARs, runtime images, automatic/unnamed modules, compilation commands, and traps.'),
(10, 'Module 10 - Concurrency', 'Priority: Medium-High. Covers thread lifecycle, Runnable/Callable/Thread, executors, Future, scheduling, synchronization, locks, concurrent APIs, race/deadlock problems, and traps.'),
(11, 'Module 11 - Java I/O and NIO', 'Priority: Medium. Covers byte/char/buffered streams, file handling, serialization, Path/Paths/Files, file operations, directory traversal, and traps.'),
(12, 'Module 12 - JDBC', 'Priority: Medium. Covers JDBC architecture, connections, statements, ResultSet, transactions, SQL injection prevention, and traps.'),
(13, 'Module 13 - Localization', 'Priority: Medium. Covers Locale, resource bundles, localized formatting/parsing, and common locale/formatter traps.'),
(14, 'Module 14 - Logging and Annotations', 'Priority: Low-Medium. Covers Java logging API, built-in annotations, annotation metadata basics, custom annotations, and traps.'),
(15, 'Module 15 - Generics', 'Priority: High. Covers generic classes/methods, inference, wildcards, bounds, PECS, raw types, erasure, heap pollution, restrictions, and traps.')
ON DUPLICATE KEY UPDATE
title = VALUES(title),
description = VALUES(description);
