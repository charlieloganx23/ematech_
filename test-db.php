<?php
// Configurações
$host = 'localhost';
$dbname = 'ematech_db';
$username = 'root';  // ou 'ematech_user' se criou usuário
$password = '';      // ou 'ematech123' se criou usuário

// Tentar conectar
try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "<h2 style='color: green;'>✅ Conexão com MySQL funcionando!</h2>";
    echo "<p>Banco de dados: <strong>$dbname</strong></p>";
    echo "<p>Host: <strong>$host</strong></p>";
    
    // Listar tabelas
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    echo "<h3>Tabelas no banco:</h3>";
    if (count($tables) > 0) {
        echo "<ul>";
        foreach ($tables as $table) {
            echo "<li>$table</li>";
        }
        echo "</ul>";
    } else {
        echo "<p>Nenhuma tabela criada ainda.</p>";
    }
    
} catch (PDOException $e) {
    echo "<h2 style='color: red;'>❌ Erro na conexão!</h2>";
    echo "<p>" . $e->getMessage() . "</p>";
}
?>