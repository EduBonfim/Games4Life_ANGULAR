# Guia de Integração Backend (Spring Boot + MySQL)

Projeto: Games4Life • Período coberto: 12–13/11/2025

Este guia explica, de ponta a ponta, como implementar no Spring Boot tudo o que foi construído no frontend Angular: autenticação (admin/cliente), área do usuário, painel admin com filtros/ordenação/paginação/exportação CSV, e fluxo de aluguel com recálculo do total no backend.

---

## 1) Arquitetura
- Frontend: Angular (existente)
- Backend: Spring Boot (REST) + JPA/Hibernate + MySQL
- Segurança: Spring Security + BCrypt (JWT opcional para etapa 2)
- CORS: liberar `http://localhost:4200`

---

## 2) Dependências (pom.xml)
Inclua ao criar o projeto (Spring Initializr):
- spring-boot-starter-web
- spring-boot-starter-data-jpa
- spring-boot-starter-validation
- spring-boot-starter-security
- mysql-connector-j
- lombok
- (opcional) jjwt-api para JWT posterior

Exemplo mínimo (trecho):
```xml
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
</dependencies>
```

---

## 3) Configuração (application.yml)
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

Crie o banco antes: `CREATE DATABASE games4life CHARACTER SET utf8mb4;`

---

## 4) Modelo de Dados (Entidades JPA)
Entidades principais: `Client`, `Console`, `Game`, `Accessory`, `Rental`.

### 4.1 Client (CPF e username únicos, senha com BCrypt)
```java
@Entity @Table(name = "clients", uniqueConstraints = {
  @UniqueConstraint(columnNames = "cpf"),
  @UniqueConstraint(columnNames = "username")
})
@Getter @Setter
public class Client {
  @Id @GeneratedValue private UUID id;
  @NotBlank private String name;
  @NotBlank @Column(nullable=false) private String cpf; // imutável via API
  @Email @NotBlank private String email;
  @NotBlank private String phone;
  @NotBlank private String username;
  @NotBlank private String password; // hash BCrypt
}
```

### 4.2 Console / Game / Accessory (preços e imagens)
```java
@Entity @Getter @Setter
public class Console { @Id @GeneratedValue private UUID id; String name; BigDecimal price; String image; }

@Entity @Getter @Setter
public class Game { @Id @GeneratedValue private UUID id; String name; BigDecimal price; String image; String console; /* id do console ou "all" */ }

@Entity @Getter @Setter
public class Accessory { @Id @GeneratedValue private UUID id; String name; BigDecimal price; String image; String console; }
```

### 4.3 Rental (aluguel com itens)
```java
@Entity @Getter @Setter
public class Rental {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional = false) private Client client;
  @ManyToOne(optional = false) private Console console;
  @NotBlank private String plan; // Semanal, Mensal, Anual
  @ManyToMany private Set<Game> games = new HashSet<>();
  @ManyToMany private Set<Accessory> accessories = new HashSet<>();
  private boolean purchaseOption;
  @Column(precision=12, scale=2) private BigDecimal totalPrice;
  @Column(nullable = false) private Instant orderDate;
}
```

---

## 5) Repositórios
```java
public interface ClientRepository extends JpaRepository<Client, UUID> {
  Optional<Client> findByCpf(String cpf);
  Optional<Client> findByUsername(String username);
  boolean existsByCpf(String cpf);
  boolean existsByUsernameIgnoreCase(String username);
}

public interface RentalRepository extends JpaRepository<Rental, Long>, JpaSpecificationExecutor<Rental> {}
public interface GameRepository extends JpaRepository<Game, UUID> { boolean existsByNameIgnoreCase(String name); }
public interface ConsoleRepository extends JpaRepository<Console, UUID> { boolean existsByNameIgnoreCase(String name); }
public interface AccessoryRepository extends JpaRepository<Accessory, UUID> { boolean existsByNameIgnoreCase(String name); }
```

---

## 6) DTOs (entrada/saída)
- `ClientDTO` (id, name, cpf, email, phone, username)
- `ClientUpdateDTO` (name, email, phone)
- `PasswordChangeDTO` (cpf, currentPassword, newPassword)
- `RentalDTO` (clientName/cpf, consoleName, plan, gameNames[], accessoryNames[], purchaseOption, totalPrice, orderDate)
- `GameDTO`, `AccessoryDTO`, `ConsoleDTO` para CRUD/listagens

---

## 7) Autenticação e Segurança
### 7.1 Configuração de segurança
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {
  @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

  @Bean SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http.csrf(csrf -> csrf.disable());
    http.cors(c -> c.configurationSource(req -> {
      var cfg = new CorsConfiguration();
      cfg.setAllowedOrigins(List.of("http://localhost:4200"));
      cfg.setAllowedMethods(List.of("GET","POST","PUT","DELETE","OPTIONS"));
      cfg.setAllowedHeaders(List.of("*"));
      var source = new UrlBasedCorsConfigurationSource();
      source.registerCorsConfiguration("/**", cfg);
      return source;
    }));

    http.authorizeHttpRequests(auth -> auth
      .requestMatchers("/api/auth/**").permitAll()
      .anyRequest().permitAll() // troque para authenticated() quando adicionar JWT
    );
    return http.build();
  }
}
```

### 7.2 Endpoints de autenticação
- `POST /api/auth/register`: valida CPF real + duplicidades; salva senha com BCrypt; retorna `ClientDTO`.
- `POST /api/auth/login`: valida usuário/senha; (etapa 2: retorna JWT).
- `POST /api/auth/change-password`: body `{cpf, currentPassword, newPassword}`; valida e atualiza hash.

Exemplo de alteração de senha:
```java
public void changePassword(String cpf, String current, String next) {
  var c = clientRepo.findByCpf(cpf).orElseThrow();
  if (!passwordEncoder.matches(current, c.getPassword())) throw new BadRequestException("Senha atual incorreta");
  c.setPassword(passwordEncoder.encode(next));
  clientRepo.save(c);
}
```

Validação de CPF: use `@org.hibernate.validator.constraints.br.CPF` no DTO, ou um `ConstraintValidator` custom se quiser o mesmo algoritmo do frontend.

---

## 8) Admin – Filtros, Ordenação, Paginação e CSV
### 8.1 Especificações (Specifications) para filtros
```java
public class RentalSpecs {
  public static Specification<Rental> hasClientCpf(String cpf) {
    return (root, q, cb) -> (cpf == null || cpf.isBlank()) ? cb.conjunction() : cb.equal(root.get("client").get("cpf"), cpf);
  }
  public static Specification<Rental> hasConsoleId(UUID id) {
    return (root, q, cb) -> (id == null) ? cb.conjunction() : cb.equal(root.get("console").get("id"), id);
  }
  public static Specification<Rental> dateFrom(Instant from) {
    return (root, q, cb) -> (from == null) ? cb.conjunction() : cb.greaterThanOrEqualTo(root.get("orderDate"), from);
  }
  public static Specification<Rental> dateTo(Instant to) {
    return (root, q, cb) -> (to == null) ? cb.conjunction() : cb.lessThanOrEqualTo(root.get("orderDate"), to);
  }
}
```

### 8.2 Serviço combinando filtros e ordenação desc
```java
public Page<RentalDTO> listRentals(String clientCpf, UUID consoleId, Instant from, Instant to, Pageable pageable) {
  var spec = Specification.where(RentalSpecs.hasClientCpf(clientCpf))
      .and(RentalSpecs.hasConsoleId(consoleId))
      .and(RentalSpecs.dateFrom(from))
      .and(RentalSpecs.dateTo(to));
  return rentalRepo.findAll(spec, pageable).map(mapper::toDto);
}
```

### 8.3 Controller (endpoint paginado)
```java
@GetMapping("/api/rentals")
public Page<RentalDTO> rentals(
  @RequestParam(required=false) String clientCpf,
  @RequestParam(required=false) UUID consoleId,
  @RequestParam(required=false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
  @RequestParam(required=false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
  @PageableDefault(size=6, sort="orderDate", direction=Sort.Direction.DESC) Pageable pageable
) {
  Instant f = from == null ? null : from.atStartOfDay(ZoneId.systemDefault()).toInstant();
  Instant t = to == null ? null : to.atTime(LocalTime.MAX).atZone(ZoneId.systemDefault()).toInstant();
  return service.listRentals(clientCpf, consoleId, f, t, pageable);
}
```

### 8.4 Exportação CSV (mesmos filtros)
```java
@GetMapping(value="/api/rentals/export", produces="text/csv")
public void exportCsv(
  @RequestParam(required=false) String clientCpf,
  @RequestParam(required=false) UUID consoleId,
  @RequestParam(required=false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
  @RequestParam(required=false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
  HttpServletResponse res
) throws IOException {
  res.setHeader("Content-Disposition","attachment; filename=alugueis_"+LocalDate.now()+".csv");
  var page = rentals(clientCpf, consoleId, from, to, PageRequest.of(0, Integer.MAX_VALUE));
  try (var w = res.getWriter()) {
    w.println("Cliente;CPF;Console;Plano;Jogos;Acessórios;Opção de Compra;Total (R$);Data e Hora");
    DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").withZone(ZoneId.systemDefault());
    for (var r : page.getContent()) {
      w.println(String.join(";",
        wrap(r.getClientName()),
        wrap(r.getClientCpf()),
        wrap(r.getConsoleName()),
        wrap(r.getPlan()),
        wrap(String.join(", ", r.getGameNames())),
        wrap(String.join(", ", r.getAccessoryNames())),
        wrap(r.isPurchaseOption()?"Sim":"Não"),
        wrap(r.getTotalPrice().setScale(2).toString().replace('.',',')),
        wrap(fmt.format(r.getOrderDate()))
      ));
    }
  }
}
private String wrap(String v){ return "\"" + (v==null?"": v.replace("\"","\"\"")) + "\""; }
```

---

## 9) User Area (perfil e histórico)
- `GET /api/clients/me` → dados do cliente logado (versão 1: por CPF enviado no header/parâmetro; versão 2: JWT)
- `PUT /api/clients/me` → atualiza apenas name/email/phone (CPF/username imutáveis)
- `GET /api/rentals/me?page=0&size=6` → histórico paginado do cliente

---

## 10) Fluxo de Aluguel (finalização)
- `POST /api/rentals` com payload:
```json
{
  "clientCpf": "407.817.008-09",
  "consoleId": "<uuid>",
  "plan": "Mensal",
  "gameIds": ["<uuid>", "<uuid>"] ,
  "accessoryIds": ["<uuid>"],
  "purchaseOption": true
}
```
- No Service: recalcule o total no backend buscando preços atuais no banco:
```java
BigDecimal total = BigDecimal.ZERO;
var console = consoleRepo.findById(dto.consoleId()).orElseThrow();
total = total.add(console.getPrice());
var planPrice = Map.of("Semanal", new BigDecimal("99"), "Mensal", new BigDecimal("299"), "Anual", new BigDecimal("500"));
total = total.add(planPrice.getOrDefault(dto.plan(), BigDecimal.ZERO));
var games = gameRepo.findAllById(dto.gameIds());
for (var g : games) total = total.add(g.getPrice());
var accs = accessoryRepo.findAllById(dto.accessoryIds());
for (var a : accs) total = total.add(a.getPrice());
if (dto.purchaseOption()) total = total.add(new BigDecimal("500"));
```
- Persistir `Rental` com `orderDate = Instant.now()` e retornar `RentalDTO`.

---

## 11) CRUDs do Admin
- Games: `GET/POST/DELETE /api/games` (regras: nome único case-insensitive)
- Accessories: `GET/POST/DELETE /api/accessories`
- Consoles: `GET/POST/DELETE /api/consoles`

---

## 12) Integração com o Angular
### 12.1 Environment
`environment.ts`:
```ts
export const environment = { baseApiUrl: 'http://localhost:8080/api' };
```

### 12.2 DataService (migração gradual)
- Trocar leituras localStorage por `HttpClient` aos poucos, começando por `getGames()`:
```ts
this.http.get<GameDTO[]>(`${baseApiUrl}/games`)
```
- Depois migrar `getRentals`, `finalizeRental`, `getConsoles`, etc.
- Interceptor para JWT (etapa 2) adicionando `Authorization: Bearer <token>`.

---

## 13) Seed inicial (opcional)
Crie um `CommandLineRunner` para inserir consoles/games/acessórios caso tabelas estejam vazias, facilitando os testes.

---

## 14) Estrutura de pacotes (sugerida)
```
br.com.games4life
├─ config (Security, CORS)
├─ domain (entities JPA)
├─ dto
├─ repository
├─ service
├─ web (controllers)
└─ util (validators, mappers)
```

---

## 15) Comandos úteis (PowerShell)
```powershell
# Criar banco
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS games4life CHARACTER SET utf8mb4;"

# Rodar backend (pasta do projeto Spring)
mvn spring-boot:run

# Rodar frontend (pasta Angular)
npm start
```

---

## 16) Plano de migração incremental
1) Subir backend e apontar somente `getGames()` para a API.
2) Migrar `getConsoles()` e `getAccessories()`.
3) Migrar `finalizeRental()` (com recálculo no backend).
4) Implementar `GET /api/rentals` (Admin) + filtros/paginação/export.
5) Migrar autenticação (register/login) → depois JWT.
6) Migrar User Area (`/clients/me`, `/rentals/me`).

---

## 17) Próximos passos
- JWT + Refresh Token
- Flyway para versionar schema
- Docker (MySQL + backend)
- Observabilidade (Actuator + logs estruturados)

---

### Checklist de conformidade com o frontend (12–13/11)
- [x] CPF real + duplicidade (register)
- [x] Username duplicado (register)
- [x] Change password por CPF (valida senha atual)
- [x] CPF imutável via API
- [x] Admin: filtros (cliente, console, período)
- [x] Admin: ordenação por data desc
- [x] Admin: paginação (6 por página)
- [x] Admin: export CSV (registros filtrados)
- [x] Rentals com games/acessórios (ManyToMany)
- [x] Recalcular totalPrice no backend
- [x] Endpoints para Games/Accessories/Consoles (CRUD)

---

Com isso, você tem um backend completo e alinhado com as funcionalidades do Angular. Quando quiser, posso gerar um esqueleto de projeto Spring com esses pacotes/entidades/controllers para acelerar seu start.