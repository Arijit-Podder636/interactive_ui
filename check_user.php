<?php
header('Content-Type: application/json');

// Dummy existing usernames/emails
$existingUsers = ["bruno", "user1", "admin"];
$existingEmails = ["taken@example.com", "admin@example.com", "user1@gmail.com"]; // ✅ Added user1@gmail.com

$response = [
    "usernameExists" => false,
    "emailExists" => false
];

// Get POST parameters
$username = isset($_POST['username']) ? strtolower(trim($_POST['username'])) : "";
$email = isset($_POST['email']) ? strtolower(trim($_POST['email'])) : "";

if (!empty($username)) {
    $response["usernameExists"] = in_array($username, $existingUsers);
}

if (!empty($email)) {
    $response["emailExists"] = in_array($email, $existingEmails);
}

echo json_encode($response);
?>
