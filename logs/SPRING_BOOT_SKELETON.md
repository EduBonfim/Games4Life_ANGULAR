# Esqueleto do Backend Spring Boot (Games4Life)

Objetivo: fornecer uma base mínima e organizada para iniciar o backend em Spring Boot + JPA + MySQL, alinhado ao frontend Angular existente.

Java 17 • Spring Boot 3.x • Maven

---

## 1) Estrutura de Pastas (sugerida)
```
backend/
├─ pom.xml
├─ src/
│  ├─ main/
│  │  ├─ java/br/com/games4life/
│  │  │  ├─ Games4LifeApplication.java
│  │  │  ├─ config/
│  │  │  │  └─ SecurityConfig.java
│  │  │  ├─ domain/
│  │  │  │  ├─ Client.java
│  │  │  │  ├─ Console.java
│  │  │  │  ├─ Game.java
│  │  │  │  ├─ Accessory.java
│  │  │  │  └─ Rental.java
│  │  │  ├─ dto/
│  │  │  │  ├─ ClientDTO.java
│  │  │  │  ├─ ClientUpdateDTO.java
│  │  │  │  ├─ PasswordChangeDTO.java
│  │  │  │  ├─ GameDTO.java
│  │  │  │  ├─ AccessoryDTO.java
│  │  │  │  ├─ ConsoleDTO.java
│  │  │  │  └─ RentalDTO.java
│  │  │  ├─ repository/
│  │  │  │  ├─ ClientRepository.java
│  │  │  │  ├─ ConsoleRepository.java
│  │  │  │  ├─ GameRepository.java
│  │  │  │  ├─ AccessoryRepository.java
│  │  │  │  └─ RentalRepository.java
│  │  │  ├─ service/
│  │  │  │  ├─ AuthService.java
│  │  │  │  ├─ ClientService.java
│  │  │  │  ├─ CatalogService.java
│  │  │  │  └─ RentalService.java
│  │  │  ├─ web/
│  │  │  │  ├─ AuthController.java
│  │  │  │  ├─ ClientsController.java
│  │  │  │  ├─ CatalogController.java
│  │  │  │  └─ RentalsController.java
│  │  │  └─ util/
│  │  │     ├─ CPFValidator.java (opcional)
│  │  │     └─ CsvWriter.java (opcional)
│  │  └─ resources/
│  │     ├─ application.yml
│  │     └─ data.sql (opcional)
│  └─ test/java/br/com/games4life/
│     └─ Games4LifeApplicationTests.java
```

---

## 2) `pom.xml` (mínimo)
```xml
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <groupId>br.com.games4life</groupId>
  <artifactId>games4life</artifactId>
  <version>0.0.1-SNAPSHOT</version>
  <properties>
    <java.version>17</java.version>
    <spring.boot.version>3.3.0</spring.boot.version>
  </properties>
  <dependencyManagement>
    <dependencies>
      <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-dependencies</artifactId>
        <version>${spring.boot.version}</version>
        <type>pom</type>
        <scope>import</scope>
      </dependency>
    </dependencies>
  </dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    <dependency>
      <groupId>com.mysql</groupId>
      <artifactId>mysql-connector-j</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.projectlombok</groupId>
      <artifactId>lombok</artifactId>
      <optional>true</optional>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>
```

---

## 3) `application.yml` (mínimo)
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/games4life?useSSL=false&serverTimezone=UTC
    username: root
    password: sua_senha
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        format_sql: true
server:
  port: 8080
```

---

## 4) Classe principal
```java
@SpringBootApplication
public class Games4LifeApplication {
  public static void main(String[] args) { SpringApplication.run(Games4LifeApplication.class, args); }
}
```

---

## 5) Entidades (stubs)
```java
// Client.java
@Entity @Table(name="clients", uniqueConstraints={@UniqueConstraint(columnNames="cpf"), @UniqueConstraint(columnNames="username")})
@Getter @Setter
public class Client {
  @Id @GeneratedValue private UUID id;
  @Column(nullable=false) private String name;
  @Column(nullable=false) private String cpf; // imutável
  @Column(nullable=false) private String email;
  @Column(nullable=false) private String phone;
  @Column(nullable=false) private String username;
  @Column(nullable=false) private String password; // BCrypt
}

// Console.java
@Entity @Getter @Setter
public class Console { @Id @GeneratedValue private UUID id; String name; BigDecimal price; String image; }

// Game.java
@Entity @Getter @Setter
public class Game { @Id @GeneratedValue private UUID id; String name; BigDecimal price; String image; String console; }

// Accessory.java
@Entity @Getter @Setter
public class Accessory { @Id @GeneratedValue private UUID id; String name; BigDecimal price; String image; String console; }

// Rental.java
@Entity @Getter @Setter
public class Rental {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional=false) private Client client;
  @ManyToOne(optional=false) private Console console;
  @Column(nullable=false) private String plan;
  @ManyToMany private Set<Game> games = new HashSet<>();
  @ManyToMany private Set<Accessory> accessories = new HashSet<>();
  private boolean purchaseOption;
  @Column(precision=12, scale=2) private BigDecimal totalPrice;
  @Column(nullable=false) private Instant orderDate;
}
```

---

## 6) DTOs (stubs)
```java
public record ClientDTO(UUID id, String name, String cpf, String email, String phone, String username) {}
public record ClientUpdateDTO(String name, String email, String phone) {}
public record PasswordChangeDTO(String cpf, String currentPassword, String newPassword) {}
public record GameDTO(UUID id, String name, BigDecimal price, String image, String console) {}
public record AccessoryDTO(UUID id, String name, BigDecimal price, String image, String console) {}
public record ConsoleDTO(UUID id, String name, BigDecimal price, String image) {}
public record RentalDTO(Long id, String clientName, String clientCpf, String consoleName, String plan,
                        List<String> gameNames, List<String> accessoryNames, boolean purchaseOption,
                        BigDecimal totalPrice, Instant orderDate) {}
```

---

## 7) Repositórios (stubs)
```java
public interface ClientRepository extends JpaRepository<Client, UUID> {
  Optional<Client> findByCpf(String cpf);
  Optional<Client> findByUsername(String username);
}
public interface ConsoleRepository extends JpaRepository<Console, UUID> {}
public interface GameRepository extends JpaRepository<Game, UUID> {}
public interface AccessoryRepository extends JpaRepository<Accessory, UUID> {}
public interface RentalRepository extends JpaRepository<Rental, Long>, JpaSpecificationExecutor<Rental> {}
```

---

## 8) Segurança (stub)
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
  @Bean PasswordEncoder passwordEncoder(){ return new BCryptPasswordEncoder(); }
  @Bean SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http.csrf(csrf -> csrf.disable());
    http.cors(c -> c.configurationSource(req -> {
      var cfg = new CorsConfiguration();
      cfg.setAllowedOrigins(List.of("http://localhost:4200"));
      cfg.setAllowedMethods(List.of("GET","POST","PUT","DELETE","OPTIONS"));
      cfg.setAllowedHeaders(List.of("*"));
      var src = new UrlBasedCorsConfigurationSource();
      src.registerCorsConfiguration("/**", cfg); return src;
    }));
    http.authorizeHttpRequests(a -> a.requestMatchers("/api/auth/**").permitAll().anyRequest().permitAll());
    return http.build();
  }
}
```

---

## 9) Services (assinaturas)
```java
@Service
public class AuthService {
  public ClientDTO register(/* dados */){ return null; }
  public ClientDTO login(/* dados */){ return null; }
  public void changePassword(String cpf, String current, String next) {}
}

@Service
public class ClientService {
  public ClientDTO me(String cpf){ return null; }
  public ClientDTO updateMe(String cpf, ClientUpdateDTO dto){ return null; }
}

@Service
public class CatalogService {
  public List<GameDTO> listGames(){ return List.of(); }
  public List<AccessoryDTO> listAccessories(){ return List.of(); }
  public List<ConsoleDTO> listConsoles(){ return List.of(); }
}

@Service
public class RentalService {
  public Page<RentalDTO> list(String cpf, UUID consoleId, Instant from, Instant to, Pageable pageable){ return Page.empty(); }
  public RentalDTO create(/* payload */){ return null; }
}
```

---

## 10) Controllers (rotas)
```java
@RestController @RequestMapping("/api/auth")
public class AuthController {
  @PostMapping("/register") public ClientDTO register(@RequestBody /*DTO*/ body){ return null; }
  @PostMapping("/login") public ClientDTO login(@RequestBody /*DTO*/ body){ return null; }
  @PostMapping("/change-password") public void change(@RequestBody PasswordChangeDTO dto) {}
}

@RestController @RequestMapping("/api/clients")
public class ClientsController {
  @GetMapping("/me") public ClientDTO me(@RequestParam String cpf){ return null; }
  @PutMapping("/me") public ClientDTO update(@RequestParam String cpf, @RequestBody ClientUpdateDTO dto){ return null; }
}

@RestController @RequestMapping("/api")
public class CatalogController {
  @GetMapping("/games") public List<GameDTO> games(){ return List.of(); }
  @GetMapping("/accessories") public List<AccessoryDTO> accessories(){ return List.of(); }
  @GetMapping("/consoles") public List<ConsoleDTO> consoles(){ return List.of(); }
}

@RestController @RequestMapping("/api/rentals")
public class RentalsController {
  @GetMapping public Page<RentalDTO> list(/* filtros + pageable */){ return Page.empty(); }
  @GetMapping(value="/export", produces="text/csv") public void export(/* filtros */, HttpServletResponse res) {}
  @PostMapping public RentalDTO create(@RequestBody /*DTO*/ body){ return null; }
}
```

---

## 11) Specifications (filtros de aluguel)
```java
public class RentalSpecs {
  public static Specification<Rental> hasClientCpf(String cpf){ /* impl */ return null; }
  public static Specification<Rental> hasConsoleId(UUID id){ /* impl */ return null; }
  public static Specification<Rental> dateFrom(Instant from){ /* impl */ return null; }
  public static Specification<Rental> dateTo(Instant to){ /* impl */ return null; }
}
```

---

## 12) CSV helper (opcional)
```java
@Component
public class CsvWriter {
  public void writeRentals(List<RentalDTO> list, Writer w) throws IOException { /* print header + lines */ }
}
```

---

## 13) Seed (opcional)
```java
@Bean CommandLineRunner seed(ConsoleRepository consoles, GameRepository games, AccessoryRepository accs){
  return args -> { /* inserir dados se vazio */ };
}
```

---

## 14) Integração com Angular (endereços)
- `GET /api/games` → substituir `DataService.getGames()`
- `GET /api/consoles` → substituir `getConsoles()`
- `POST /api/rentals` → substituir `finalizeRental()`
- `GET /api/rentals?clientCpf=&consoleId=&from=&to=&page=0&size=6` → Admin com filtros/paginação
- `GET /api/rentals/export?...` → Export CSV
- `POST /api/auth/register|login|change-password` → autenticação/alteração senha
- `GET/PUT /api/clients/me` → área do usuário

---

## 15) Comandos úteis (PowerShell)
```powershell
# Criar DB
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS games4life CHARACTER SET utf8mb4;"

# Rodar backend (na pasta backend)
mvn spring-boot:run

# Rodar frontend (na pasta Angular)
npm start
```

---

Pronto: com este esqueleto você pode gerar os arquivos e implementar as partes de acordo com o guia detalhado em `SPRING_BOOT_GUIDE.md`. Se quiser, posso criar automaticamente um projeto Maven com essa estrutura básica.