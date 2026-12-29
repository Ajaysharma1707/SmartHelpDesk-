// Test BCrypt match using a simple implementation via Java subprocess
const { execSync } = require('child_process');

// Use Java to verify BCrypt
const javaCode = `
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
public class Test {
  public static void main(String[] args) {
    BCryptPasswordEncoder enc = new BCryptPasswordEncoder();
    String hash = "$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm";
    System.out.println("password matches: " + enc.matches("password", hash));
    System.out.println("password1 matches: " + enc.matches("password1", hash));
  }
}
`;
console.log("Need Java approach - checking testuser2 hash manually");
// Check if the V1 migration hash is used in testuser2
// testuser2 hash: $2a$10$AhxNcwjB1OzE49vVtfjDP.5blNhSAfOjf4YQPgYhVdZzSM8/NggRC
// ajay hash:      $2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm (from V1 - password: "password")
// These are different hashes so testuser2 was likely created with a different password
console.log("ajay hash (known password='password'): $2a$10$636nlu1mw...");
console.log("testuser2 hash (unknown password): $2a$10$AhxNcwjB...");
