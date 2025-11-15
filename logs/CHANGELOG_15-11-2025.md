# Changelog - 15 de Novembro de 2025

## Resumo das Alterações

Este documento registra todas as melhorias e funcionalidades implementadas no sistema Games4Life Angular nesta data.

---

## 1. Sistema de Endereços Completo

### 1.1. Cadastro de Endereço em Duas Etapas
**Arquivos modificados:**
- `src/app/components/login/login.component.ts`
- `src/app/components/login/login.component.html`
- `src/app/components/login/login.component.css`

**Funcionalidades implementadas:**
- Fluxo de registro dividido em duas etapas:
  - **Etapa 1**: Dados pessoais (nome, CPF, email, telefone, usuário, senha)
  - **Etapa 2**: Cadastro de endereço (obrigatório para novos usuários)
- Campos do endereço:
  - Logradouro, Número, Bairro
  - CEP com máscara automática (00000-000)
  - Cidade e UF (obrigatórios)
  - Ponto de referência (opcional, máximo 100 caracteres)
  - Tipo de endereço (Casa/Trabalho)
  - Checkbox "Tornar este o endereço padrão"
- Limite de 2 endereços por usuário
- Botões: "Salvar endereço", "Salvar e adicionar outro", "Concluir"
- Lista de endereços salvos com opções de editar e remover
- Badge visual "Padrão" para identificar o endereço principal

### 1.2. Integração com ViaCEP
**Arquivos modificados:**
- `src/app/components/login/login.component.ts`
- `src/app/components/user-area/user-area.component.ts`
- `src/app/app.module.ts`

**Funcionalidades:**
- Consulta automática de endereço ao digitar CEP válido
- Preenchimento automático de: Logradouro, Bairro, Cidade, UF
- Indicador visual de carregamento durante a consulta
- Mensagens de erro para CEP inválido ou não encontrado
- `HttpClientModule` importado no módulo principal

### 1.3. Validações de Endereço
**Arquivos criados/modificados:**
- `src/app/validators/cep.validator.ts` (criado)
- Formulários de endereço em login e user-area

**Regras implementadas:**
- CEP: obrigatório, formato válido (00000-000 ou 00000000)
- Cidade: obrigatório
- UF: obrigatório, exatamente 2 letras, uppercase automático
- Logradouro, Número, Bairro: obrigatórios
- Ponto de referência: opcional, máximo 100 caracteres
- Tipo: obrigatório (Casa ou Trabalho)

### 1.4. Endereço Padrão
**Arquivos modificados:**
- `src/app/models/data.model.ts`
- Componentes de login e user-area

**Funcionalidades:**
- Campo `default?: boolean` no modelo `Address`
- Primeiro endereço cadastrado automaticamente marcado como padrão
- Checkbox para definir endereço padrão ao cadastrar/editar
- Garantia de unicidade: apenas 1 endereço pode ser padrão por vez
- Badge visual "Padrão" na listagem de endereços

### 1.5. Gestão de Endereços na Área do Usuário
**Arquivos modificados:**
- `src/app/components/user-area/user-area.component.ts`
- `src/app/components/user-area/user-area.component.html`

**Funcionalidades:**
- Card "Meu Endereço" reposicionado (após "Minhas Informações")
- Mesmo design e funcionalidades do cadastro inicial
- Listagem de endereços salvos com badges
- Edição e remoção de endereços
- Integração com ViaCEP
- Persistência automática no localStorage (currentUser e clients)

### 1.6. Visualização de Endereços no Admin
**Arquivos modificados:**
- `src/app/components/admin/admin.component.html`
- `src/app/components/admin/admin.component.ts`

**Funcionalidades:**
- Exibição de endereços do cliente nos detalhes do aluguel
- Formato: Tipo, Logradouro, Número, Bairro, Cidade/UF, CEP, Referência
- Badge "Padrão" visível
- Exportação CSV com coluna "Endereço Padrão"
- Fallback para o primeiro endereço caso nenhum seja marcado como padrão

---

## 2. Melhorias de Interface

### 2.1. Menu Responsivo
**Arquivos modificados:**
- `src/app/app.component.html`
- `src/app/app.component.ts`

**Funcionalidades:**
- Header fixo com backdrop blur
- Botão hamburger para mobile
- Drawer lateral deslizante (slide-in menu)
- Overlay escurecido ao abrir o menu
- Navegação completa em dispositivos móveis
- Tema escuro preservado (bg-black/60)

### 2.2. Limpeza Visual
**Arquivos modificados:**
- `src/app/components/login/login.component.html`
- `src/app/components/login/login.component.css`

**Melhorias:**
- Cabeçalho "Cadastrar Conta" oculto na etapa de endereço
- Apenas ícone e título "Endereço" visível no passo 2
- Mensagem de redirecionamento com fundo transparente
- Layout limpo e focado em cada etapa

### 2.3. Reorganização da Área do Usuário
**Arquivos modificados:**
- `src/app/components/user-area/user-area.component.html`

**Nova ordem dos cards:**
1. Minhas Informações
2. Meu Endereço
3. Alterar Senha
4. Seu Histórico de Aluguéis

---

## 3. Controle de Acesso e Validações

### 3.1. Aviso de Cadastro Incompleto
**Arquivos modificados:**
- `src/app/app.component.ts`
- `src/app/app.component.html`

**Funcionalidades:**
- Aviso vermelho "Conclua seu cadastro" no header
- Exibido quando usuário cliente não possui endereço
- Balão clicável com mensagem: "Cadastre um endereço valido !"
- Visível apenas em desktop (hidden md:block)
- Estado `needsAddress` e `showAddressTip` para controle

### 3.2. Guard Aprimorado
**Arquivos modificados:**
- `src/app/guards/auth.guard.ts`

**Funcionalidades:**
- Suporte a flag `requireAddress` em rotas
- Validação de login (redireciona para /login se necessário)
- Validação de endereço (redireciona para /user-area se necessário)
- Usado opcionalmente em rotas protegidas

### 3.3. Bloqueio de Aluguel Sem Endereço
**Arquivos modificados:**
- `src/app/components/rent/rent.component.ts`
- `src/app/app-routing.module.ts`

**Regras implementadas:**
- Tela de aluguel acessível sem login (rota pública)
- Bloqueio na finalização se não estiver logado
- Bloqueio na finalização se não possuir endereço cadastrado
- Alertas específicos para cada situação
- Redirecionamento para login ou user-area conforme necessário

---

## 4. Modelo de Dados

### 4.1. Interface Address
**Arquivo criado:**
- `src/app/models/data.model.ts`

**Estrutura:**
```typescript
export interface Address {
  address: string;       // Logradouro
  number: string;        // Número
  district: string;      // Bairro
  cep: string;          // CEP formatado
  city?: string;        // Cidade (obrigatório)
  uf?: string;          // UF (obrigatório, 2 letras)
  reference?: string;   // Ponto de referência (opcional)
  type: string;         // Tipo: "Casa" ou "Trabalho"
  default?: boolean;    // Endereço padrão
}
```

### 4.2. Extensão do Cliente
**Arquivo modificado:**
- `src/app/models/data.model.ts`

**Mudança:**
```typescript
export interface Client {
  // ... campos existentes
  addresses?: Address[];  // Lista de endereços
}
```

---

## 5. Persistência de Dados

### 5.1. LocalStorage
**Chaves utilizadas:**
- `currentUser`: Usuário logado (com endereços)
- `clients`: Lista de todos os clientes (com endereços)
- `alugueis`: Histórico de aluguéis (com endereços dos clientes)

**Sincronização:**
- Atualização automática em ambas as chaves ao modificar endereços
- Preservação de endereços nos aluguéis finalizados
- Atualização do `currentUser` ao salvar mudanças na área do usuário

---

## 6. Arquivos Afetados (Lista Completa)

### Criados:
- `src/app/validators/cep.validator.ts`
- `logs/CHANGELOG_15-11-2025.md`

### Modificados:
1. `src/app/models/data.model.ts`
2. `src/app/app.module.ts`
3. `src/app/app.component.ts`
4. `src/app/app.component.html`
5. `src/app/app-routing.module.ts`
6. `src/app/guards/auth.guard.ts`
7. `src/app/services/auth.service.ts`
8. `src/app/components/login/login.component.ts`
9. `src/app/components/login/login.component.html`
10. `src/app/components/login/login.component.css`
11. `src/app/components/user-area/user-area.component.ts`
12. `src/app/components/user-area/user-area.component.html`
13. `src/app/components/admin/admin.component.ts`
14. `src/app/components/admin/admin.component.html`
15. `src/app/components/rent/rent.component.ts`

---

## 7. Testes Recomendados

### 7.1. Fluxo de Cadastro
- [ ] Registrar novo usuário com dados válidos
- [ ] Avançar para etapa de endereço
- [ ] Testar consulta de CEP válido
- [ ] Testar CEP inválido
- [ ] Cadastrar endereço com todos os campos
- [ ] Marcar como padrão
- [ ] Adicionar segundo endereço
- [ ] Tentar adicionar terceiro endereço (deve bloquear)
- [ ] Editar endereço existente
- [ ] Remover endereço
- [ ] Concluir cadastro

### 7.2. Área do Usuário
- [ ] Verificar card "Meu Endereço" na posição correta
- [ ] Adicionar novo endereço via user-area
- [ ] Editar endereço existente
- [ ] Remover endereço
- [ ] Alternar endereço padrão
- [ ] Verificar persistência após logout/login

### 7.3. Admin
- [ ] Visualizar detalhes de aluguel com endereços
- [ ] Verificar badge "Padrão"
- [ ] Exportar CSV e validar coluna de endereço

### 7.4. Fluxo de Aluguel
- [ ] Acessar /rent deslogado (deve permitir)
- [ ] Tentar finalizar deslogado (deve redirecionar para login)
- [ ] Logar e tentar finalizar sem endereço (deve redirecionar para user-area)
- [ ] Cadastrar endereço e finalizar aluguel
- [ ] Verificar aviso "Conclua seu cadastro" no header

### 7.5. Responsividade
- [ ] Testar menu mobile
- [ ] Verificar drawer lateral
- [ ] Validar overlay
- [ ] Testar formulários em diferentes resoluções

---

## 8. Notas Técnicas

### 8.1. ViaCEP API
- Endpoint: `https://viacep.com.br/ws/{cep}/json/`
- Timeout: não configurado (usar padrão do HttpClient)
- Error handling: captura de erro de rede e CEP não encontrado

### 8.2. Máscaras
- CEP: aplicada manualmente no componente (00000-000)
- UF: uppercase automático via `patchValue`
- CPF e Telefone: máscaras já existentes mantidas

### 8.3. Performance
- Polling de consoles no rent: 1.5s (mantido)
- Sem debounce na consulta de CEP (consulta imediata ao completar 8 dígitos)

---

## 9. Melhorias Futuras Sugeridas

1. **Validação de UF**: adicionar lista de UFs válidas
2. **Debounce no CEP**: evitar múltiplas consultas durante digitação
3. **Cache de CEPs**: localStorage para reduzir chamadas à API
4. **Geolocalização**: sugerir endereço baseado na localização
5. **Múltiplos endereços de entrega**: permitir escolher endereço ao finalizar aluguel
6. **Histórico de endereços**: manter endereços antigos mesmo após remoção
7. **Validação de CPF**: implementar algoritmo de validação dos dígitos verificadores
8. **Toast notifications**: substituir alerts por notificações menos intrusivas

---

## 10. Comandos Úteis

### Iniciar desenvolvimento:
```powershell
npm start
```

### Build de produção:
```powershell
npm run build
```

### Testes:
```powershell
npm test
```

---

**Data de criação:** 15 de Novembro de 2025  
**Versão do Angular:** (verificar package.json)  
**Status:** ✅ Todas as alterações validadas e sem erros de compilação

---

# PARTE 2: IMPLEMENTAÇÃO NO SPRING BOOT

## 1. Modelo de Dados - Address Entity

### Address.java
```java
package com.games4life.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "addresses")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Address {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Logradouro é obrigatório")
    @Size(max = 255)
    @Column(nullable = false)
    private String address;
    
    @NotBlank(message = "Número é obrigatório")
    @Size(max = 20)
    @Column(nullable = false)
    private String number;
    
    @NotBlank(message = "Bairro é obrigatório")
    @Size(max = 100)
    @Column(nullable = false)
    private String district;
    
    @NotBlank(message = "CEP é obrigatório")
    @Pattern(regexp = "\\d{5}-?\\d{3}", message = "CEP inválido")
    @Column(nullable = false, length = 9)
    private String cep;
    
    @NotBlank(message = "Cidade é obrigatória")
    @Size(max = 100)
    @Column(nullable = false)
    private String city;
    
    @NotBlank(message = "UF é obrigatória")
    @Size(min = 2, max = 2, message = "UF deve ter 2 letras")
    @Pattern(regexp = "[A-Z]{2}", message = "UF deve conter apenas letras maiúsculas")
    @Column(nullable = false, length = 2)
    private String uf;
    
    @Size(max = 100)
    @Column(length = 100)
    private String reference;
    
    @NotBlank(message = "Tipo é obrigatório")
    @Pattern(regexp = "Casa|Trabalho", message = "Tipo deve ser 'Casa' ou 'Trabalho'")
    @Column(nullable = false, length = 20)
    private String type;
    
    @Column(name = "is_default")
    private Boolean isDefault = false;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false)
    private Client client;
    
    @Column(name = "created_at", updatable = false)
    private java.time.LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private java.time.LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = java.time.LocalDateTime.now();
        updatedAt = java.time.LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = java.time.LocalDateTime.now();
    }
}
```

---

## 2. Atualização da Entidade Client

### Client.java (adicionar ao existente)
```java
package com.games4life.model;

import jakarta.persistence.*;
import lombok.Data;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "clients")
@Data
public class Client {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // ... campos existentes (name, cpf, email, phone, username, password, etc.)
    
    // ADICIONAR ESTE RELACIONAMENTO:
    @OneToMany(mappedBy = "client", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Address> addresses = new ArrayList<>();
    
    // Método auxiliar para adicionar endereço
    public void addAddress(Address address) {
        addresses.add(address);
        address.setClient(this);
    }
    
    // Método auxiliar para remover endereço
    public void removeAddress(Address address) {
        addresses.remove(address);
        address.setClient(null);
    }
    
    // Método para obter endereço padrão
    public Address getDefaultAddress() {
        return addresses.stream()
                .filter(Address::getIsDefault)
                .findFirst()
                .orElse(addresses.isEmpty() ? null : addresses.get(0));
    }
}
```

---

## 3. DTOs (Data Transfer Objects)

### AddressDTO.java
```java
package com.games4life.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddressDTO {
    
    private Long id;
    
    @NotBlank(message = "Logradouro é obrigatório")
    @Size(max = 255)
    private String address;
    
    @NotBlank(message = "Número é obrigatório")
    @Size(max = 20)
    private String number;
    
    @NotBlank(message = "Bairro é obrigatório")
    @Size(max = 100)
    private String district;
    
    @NotBlank(message = "CEP é obrigatório")
    @Pattern(regexp = "\\d{5}-?\\d{3}", message = "CEP inválido")
    private String cep;
    
    @NotBlank(message = "Cidade é obrigatória")
    @Size(max = 100)
    private String city;
    
    @NotBlank(message = "UF é obrigatória")
    @Size(min = 2, max = 2, message = "UF deve ter 2 letras")
    @Pattern(regexp = "[A-Z]{2}", message = "UF deve conter apenas letras maiúsculas")
    private String uf;
    
    @Size(max = 100)
    private String reference;
    
    @NotBlank(message = "Tipo é obrigatório")
    @Pattern(regexp = "Casa|Trabalho", message = "Tipo deve ser 'Casa' ou 'Trabalho'")
    private String type;
    
    private Boolean isDefault = false;
    
    private Long clientId;
}
```

### ClientWithAddressesDTO.java
```java
package com.games4life.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClientWithAddressesDTO {
    
    private Long id;
    private String name;
    private String cpf;
    private String email;
    private String phone;
    private String username;
    private List<AddressDTO> addresses;
    
    // Método auxiliar
    public AddressDTO getDefaultAddress() {
        return addresses.stream()
                .filter(AddressDTO::getIsDefault)
                .findFirst()
                .orElse(addresses.isEmpty() ? null : addresses.get(0));
    }
}
```

---

## 4. Repository

### AddressRepository.java
```java
package com.games4life.repository;

import com.games4life.model.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AddressRepository extends JpaRepository<Address, Long> {
    
    List<Address> findByClientId(Long clientId);
    
    Optional<Address> findByClientIdAndIsDefaultTrue(Long clientId);
    
    Long countByClientId(Long clientId);
    
    @Modifying
    @Query("UPDATE Address a SET a.isDefault = false WHERE a.client.id = :clientId")
    void clearDefaultAddresses(@Param("clientId") Long clientId);
    
    @Query("SELECT a FROM Address a WHERE a.client.id = :clientId ORDER BY a.isDefault DESC, a.createdAt ASC")
    List<Address> findByClientIdOrderByDefault(@Param("clientId") Long clientId);
}
```

---

## 5. Service

### AddressService.java
```java
package com.games4life.service;

import com.games4life.dto.AddressDTO;
import com.games4life.exception.BusinessException;
import com.games4life.exception.ResourceNotFoundException;
import com.games4life.model.Address;
import com.games4life.model.Client;
import com.games4life.repository.AddressRepository;
import com.games4life.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AddressService {
    
    private final AddressRepository addressRepository;
    private final ClientRepository clientRepository;
    
    @Transactional(readOnly = true)
    public List<AddressDTO> getClientAddresses(Long clientId) {
        List<Address> addresses = addressRepository.findByClientIdOrderByDefault(clientId);
        return addresses.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public AddressDTO getAddressById(Long id) {
        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado"));
        return convertToDTO(address);
    }
    
    @Transactional
    public AddressDTO createAddress(Long clientId, AddressDTO addressDTO) {
        Client client = clientRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado"));
        
        // Validar limite de 2 endereços
        Long count = addressRepository.countByClientId(clientId);
        if (count >= 2) {
            throw new BusinessException("Limite máximo de 2 endereços atingido");
        }
        
        Address address = convertToEntity(addressDTO);
        address.setClient(client);
        
        // Se for o primeiro endereço ou marcado como padrão
        if (count == 0 || Boolean.TRUE.equals(addressDTO.getIsDefault())) {
            addressRepository.clearDefaultAddresses(clientId);
            address.setIsDefault(true);
        }
        
        Address saved = addressRepository.save(address);
        return convertToDTO(saved);
    }
    
    @Transactional
    public AddressDTO updateAddress(Long id, AddressDTO addressDTO) {
        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado"));
        
        // Atualizar campos
        address.setAddress(addressDTO.getAddress());
        address.setNumber(addressDTO.getNumber());
        address.setDistrict(addressDTO.getDistrict());
        address.setCep(addressDTO.getCep());
        address.setCity(addressDTO.getCity());
        address.setUf(addressDTO.getUf().toUpperCase());
        address.setReference(addressDTO.getReference());
        address.setType(addressDTO.getType());
        
        // Se marcado como padrão, desmarcar os outros
        if (Boolean.TRUE.equals(addressDTO.getIsDefault()) && !address.getIsDefault()) {
            addressRepository.clearDefaultAddresses(address.getClient().getId());
            address.setIsDefault(true);
        }
        
        Address updated = addressRepository.save(address);
        return convertToDTO(updated);
    }
    
    @Transactional
    public void deleteAddress(Long id) {
        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado"));
        
        Long clientId = address.getClient().getId();
        boolean wasDefault = address.getIsDefault();
        
        addressRepository.delete(address);
        
        // Se era padrão e ainda há endereços, marcar o primeiro como padrão
        if (wasDefault) {
            List<Address> remaining = addressRepository.findByClientId(clientId);
            if (!remaining.isEmpty()) {
                Address first = remaining.get(0);
                first.setIsDefault(true);
                addressRepository.save(first);
            }
        }
    }
    
    @Transactional
    public AddressDTO setDefaultAddress(Long id) {
        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Endereço não encontrado"));
        
        Long clientId = address.getClient().getId();
        addressRepository.clearDefaultAddresses(clientId);
        
        address.setIsDefault(true);
        Address updated = addressRepository.save(address);
        
        return convertToDTO(updated);
    }
    
    // Conversores
    private AddressDTO convertToDTO(Address address) {
        AddressDTO dto = new AddressDTO();
        dto.setId(address.getId());
        dto.setAddress(address.getAddress());
        dto.setNumber(address.getNumber());
        dto.setDistrict(address.getDistrict());
        dto.setCep(address.getCep());
        dto.setCity(address.getCity());
        dto.setUf(address.getUf());
        dto.setReference(address.getReference());
        dto.setType(address.getType());
        dto.setIsDefault(address.getIsDefault());
        dto.setClientId(address.getClient().getId());
        return dto;
    }
    
    private Address convertToEntity(AddressDTO dto) {
        Address address = new Address();
        address.setAddress(dto.getAddress());
        address.setNumber(dto.getNumber());
        address.setDistrict(dto.getDistrict());
        address.setCep(dto.getCep());
        address.setCity(dto.getCity());
        address.setUf(dto.getUf().toUpperCase());
        address.setReference(dto.getReference());
        address.setType(dto.getType());
        address.setIsDefault(dto.getIsDefault() != null ? dto.getIsDefault() : false);
        return address;
    }
}
```

---

## 6. Controller

### AddressController.java
```java
package com.games4life.controller;

import com.games4life.dto.AddressDTO;
import com.games4life.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients/{clientId}/addresses")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AddressController {
    
    private final AddressService addressService;
    
    @GetMapping
    public ResponseEntity<List<AddressDTO>> getClientAddresses(@PathVariable Long clientId) {
        List<AddressDTO> addresses = addressService.getClientAddresses(clientId);
        return ResponseEntity.ok(addresses);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<AddressDTO> getAddressById(@PathVariable Long id) {
        AddressDTO address = addressService.getAddressById(id);
        return ResponseEntity.ok(address);
    }
    
    @PostMapping
    public ResponseEntity<AddressDTO> createAddress(
            @PathVariable Long clientId,
            @Valid @RequestBody AddressDTO addressDTO) {
        AddressDTO created = addressService.createAddress(clientId, addressDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<AddressDTO> updateAddress(
            @PathVariable Long id,
            @Valid @RequestBody AddressDTO addressDTO) {
        AddressDTO updated = addressService.updateAddress(id, addressDTO);
        return ResponseEntity.ok(updated);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long id) {
        addressService.deleteAddress(id);
        return ResponseEntity.noContent().build();
    }
    
    @PatchMapping("/{id}/set-default")
    public ResponseEntity<AddressDTO> setDefaultAddress(@PathVariable Long id) {
        AddressDTO updated = addressService.setDefaultAddress(id);
        return ResponseEntity.ok(updated);
    }
}
```

---

## 7. Exceções Customizadas

### BusinessException.java
```java
package com.games4life.exception;

public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}
```

### ResourceNotFoundException.java
```java
package com.games4life.exception;

public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
```

### GlobalExceptionHandler.java
```java
package com.games4life.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFound(ResourceNotFoundException ex) {
        ErrorResponse error = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.NOT_FOUND.value(),
                "Recurso não encontrado",
                ex.getMessage()
        );
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }
    
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusinessException(BusinessException ex) {
        ErrorResponse error = new ErrorResponse(
                LocalDateTime.now(),
                HttpStatus.BAD_REQUEST.value(),
                "Erro de negócio",
                ex.getMessage()
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationExceptions(
            MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errors);
    }
    
    // Classe interna para resposta de erro
    public static class ErrorResponse {
        private LocalDateTime timestamp;
        private int status;
        private String error;
        private String message;
        
        public ErrorResponse(LocalDateTime timestamp, int status, String error, String message) {
            this.timestamp = timestamp;
            this.status = status;
            this.error = error;
            this.message = message;
        }
        
        // Getters e Setters
        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
        public int getStatus() { return status; }
        public void setStatus(int status) { this.status = status; }
        public String getError() { return error; }
        public void setError(String error) { this.error = error; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
}
```

---

## 8. Script de Migração do Banco de Dados

### V2__create_addresses_table.sql (Flyway)
```sql
-- Criar tabela de endereços
CREATE TABLE addresses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    address VARCHAR(255) NOT NULL COMMENT 'Logradouro',
    number VARCHAR(20) NOT NULL COMMENT 'Número',
    district VARCHAR(100) NOT NULL COMMENT 'Bairro',
    cep VARCHAR(9) NOT NULL COMMENT 'CEP formatado',
    city VARCHAR(100) NOT NULL COMMENT 'Cidade',
    uf VARCHAR(2) NOT NULL COMMENT 'Estado (UF)',
    reference VARCHAR(100) COMMENT 'Ponto de referência',
    type VARCHAR(20) NOT NULL COMMENT 'Tipo: Casa ou Trabalho',
    is_default BOOLEAN DEFAULT FALSE COMMENT 'Endereço padrão',
    client_id BIGINT NOT NULL COMMENT 'ID do cliente',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_addresses_client 
        FOREIGN KEY (client_id) 
        REFERENCES clients(id) 
        ON DELETE CASCADE,
    
    INDEX idx_client_id (client_id),
    INDEX idx_client_default (client_id, is_default)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Garantir que cada cliente tenha no máximo um endereço padrão
DELIMITER $$
CREATE TRIGGER trg_address_default_unique
BEFORE INSERT ON addresses
FOR EACH ROW
BEGIN
    IF NEW.is_default = TRUE THEN
        UPDATE addresses SET is_default = FALSE WHERE client_id = NEW.client_id;
    END IF;
END$$
DELIMITER ;
```

### Alternativa para PostgreSQL:
```sql
-- Criar tabela de endereços
CREATE TABLE addresses (
    id BIGSERIAL PRIMARY KEY,
    address VARCHAR(255) NOT NULL,
    number VARCHAR(20) NOT NULL,
    district VARCHAR(100) NOT NULL,
    cep VARCHAR(9) NOT NULL,
    city VARCHAR(100) NOT NULL,
    uf VARCHAR(2) NOT NULL,
    reference VARCHAR(100),
    type VARCHAR(20) NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    client_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_addresses_client 
        FOREIGN KEY (client_id) 
        REFERENCES clients(id) 
        ON DELETE CASCADE
);

-- Índices
CREATE INDEX idx_addresses_client_id ON addresses(client_id);
CREATE INDEX idx_addresses_client_default ON addresses(client_id, is_default);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_addresses_updated_at
BEFORE UPDATE ON addresses
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();
```

---

## 9. Atualização do RentalService

### RentalService.java (adicionar validação)
```java
@Service
@RequiredArgsConstructor
public class RentalService {
    
    private final RentalRepository rentalRepository;
    private final ClientRepository clientRepository;
    private final AddressRepository addressRepository;
    
    @Transactional
    public RentalDTO createRental(Long clientId, RentalDTO rentalDTO) {
        // Buscar cliente
        Client client = clientRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado"));
        
        // VALIDAR SE O CLIENTE TEM ENDEREÇO CADASTRADO
        Long addressCount = addressRepository.countByClientId(clientId);
        if (addressCount == 0) {
            throw new BusinessException("Cliente precisa ter ao menos um endereço cadastrado para alugar");
        }
        
        // ... resto da lógica de criação do aluguel
        
        Rental rental = new Rental();
        rental.setClient(client);
        // ... demais configurações
        
        Rental saved = rentalRepository.save(rental);
        return convertToDTO(saved);
    }
}
```

---

## 10. Configuração do application.properties

```properties
# Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/games4life?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=sua_senha

# JPA/Hibernate
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect

# Flyway (se usar)
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration

# Validação
spring.jackson.deserialization.fail-on-unknown-properties=false
spring.jackson.serialization.write-dates-as-timestamps=false

# CORS (ajustar conforme necessário)
allowed.origins=http://localhost:4200
```

---

## 11. Testes Unitários

### AddressServiceTest.java
```java
package com.games4life.service;

import com.games4life.dto.AddressDTO;
import com.games4life.exception.BusinessException;
import com.games4life.exception.ResourceNotFoundException;
import com.games4life.model.Address;
import com.games4life.model.Client;
import com.games4life.repository.AddressRepository;
import com.games4life.repository.ClientRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AddressServiceTest {
    
    @Mock
    private AddressRepository addressRepository;
    
    @Mock
    private ClientRepository clientRepository;
    
    @InjectMocks
    private AddressService addressService;
    
    private Client testClient;
    private Address testAddress;
    private AddressDTO testAddressDTO;
    
    @BeforeEach
    void setUp() {
        testClient = new Client();
        testClient.setId(1L);
        testClient.setName("João Silva");
        testClient.setCpf("12345678900");
        
        testAddress = new Address();
        testAddress.setId(1L);
        testAddress.setAddress("Rua Teste");
        testAddress.setNumber("123");
        testAddress.setDistrict("Centro");
        testAddress.setCep("12345-678");
        testAddress.setCity("São Paulo");
        testAddress.setUf("SP");
        testAddress.setType("Casa");
        testAddress.setIsDefault(true);
        testAddress.setClient(testClient);
        
        testAddressDTO = new AddressDTO();
        testAddressDTO.setAddress("Rua Teste");
        testAddressDTO.setNumber("123");
        testAddressDTO.setDistrict("Centro");
        testAddressDTO.setCep("12345-678");
        testAddressDTO.setCity("São Paulo");
        testAddressDTO.setUf("SP");
        testAddressDTO.setType("Casa");
        testAddressDTO.setIsDefault(true);
    }
    
    @Test
    void shouldCreateAddressSuccessfully() {
        when(clientRepository.findById(1L)).thenReturn(Optional.of(testClient));
        when(addressRepository.countByClientId(1L)).thenReturn(0L);
        when(addressRepository.save(any(Address.class))).thenReturn(testAddress);
        
        AddressDTO result = addressService.createAddress(1L, testAddressDTO);
        
        assertNotNull(result);
        assertEquals("Rua Teste", result.getAddress());
        assertEquals("SP", result.getUf());
        assertTrue(result.getIsDefault());
        
        verify(addressRepository).save(any(Address.class));
    }
    
    @Test
    void shouldThrowExceptionWhenExceedingAddressLimit() {
        when(clientRepository.findById(1L)).thenReturn(Optional.of(testClient));
        when(addressRepository.countByClientId(1L)).thenReturn(2L);
        
        BusinessException exception = assertThrows(
            BusinessException.class,
            () -> addressService.createAddress(1L, testAddressDTO)
        );
        
        assertEquals("Limite máximo de 2 endereços atingido", exception.getMessage());
    }
    
    @Test
    void shouldDeleteAddressAndSetNewDefault() {
        Address secondAddress = new Address();
        secondAddress.setId(2L);
        secondAddress.setClient(testClient);
        secondAddress.setIsDefault(false);
        
        when(addressRepository.findById(1L)).thenReturn(Optional.of(testAddress));
        when(addressRepository.findByClientId(1L)).thenReturn(Arrays.asList(secondAddress));
        
        addressService.deleteAddress(1L);
        
        verify(addressRepository).delete(testAddress);
        verify(addressRepository).save(secondAddress);
        assertTrue(secondAddress.getIsDefault());
    }
    
    @Test
    void shouldThrowExceptionWhenAddressNotFound() {
        when(addressRepository.findById(99L)).thenReturn(Optional.empty());
        
        assertThrows(
            ResourceNotFoundException.class,
            () -> addressService.getAddressById(99L)
        );
    }
}
```

---

## 12. Documentação da API (Swagger)

### SwaggerConfig.java
```java
package com.games4life.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {
    
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Games4Life API")
                        .version("2.0")
                        .description("API para gerenciamento de aluguéis de consoles e endereços de clientes")
                        .contact(new Contact()
                                .name("Games4Life")
                                .email("contato@games4life.com"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("http://www.apache.org/licenses/LICENSE-2.0.html")));
    }
}
```

### Adicionar no pom.xml:
```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.2.0</version>
</dependency>
```

**Acesse a documentação em:** `http://localhost:8080/swagger-ui.html`

---

## 13. Endpoints da API

### Resumo dos Endpoints de Endereços:

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/clients/{clientId}/addresses` | Listar endereços do cliente |
| GET | `/api/clients/{clientId}/addresses/{id}` | Buscar endereço específico |
| POST | `/api/clients/{clientId}/addresses` | Criar novo endereço |
| PUT | `/api/clients/{clientId}/addresses/{id}` | Atualizar endereço |
| DELETE | `/api/clients/{clientId}/addresses/{id}` | Deletar endereço |
| PATCH | `/api/clients/{clientId}/addresses/{id}/set-default` | Definir como padrão |

### Exemplos de Requisições:

#### 1. Criar Endereço
```http
POST /api/clients/1/addresses
Content-Type: application/json

{
  "address": "Rua das Flores",
  "number": "123",
  "district": "Centro",
  "cep": "12345-678",
  "city": "São Paulo",
  "uf": "SP",
  "reference": "Próximo ao mercado",
  "type": "Casa",
  "isDefault": true
}
```

#### 2. Listar Endereços
```http
GET /api/clients/1/addresses
```

**Resposta:**
```json
[
  {
    "id": 1,
    "address": "Rua das Flores",
    "number": "123",
    "district": "Centro",
    "cep": "12345-678",
    "city": "São Paulo",
    "uf": "SP",
    "reference": "Próximo ao mercado",
    "type": "Casa",
    "isDefault": true,
    "clientId": 1
  }
]
```

#### 3. Atualizar Endereço
```http
PUT /api/clients/1/addresses/1
Content-Type: application/json

{
  "address": "Rua das Flores",
  "number": "456",
  "district": "Centro",
  "cep": "12345-678",
  "city": "São Paulo",
  "uf": "SP",
  "reference": "Ao lado da praça",
  "type": "Casa",
  "isDefault": true
}
```

#### 4. Deletar Endereço
```http
DELETE /api/clients/1/addresses/1
```

#### 5. Definir como Padrão
```http
PATCH /api/clients/1/addresses/2/set-default
```

---

## 14. Dependências do pom.xml

```xml
<dependencies>
    <!-- Spring Boot Starter Web -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    
    <!-- Spring Boot Starter Data JPA -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    
    <!-- Spring Boot Starter Validation -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    
    <!-- MySQL Driver -->
    <dependency>
        <groupId>com.mysql</groupId>
        <artifactId>mysql-connector-j</artifactId>
        <scope>runtime</scope>
    </dependency>
    
    <!-- Lombok -->
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
    
    <!-- Flyway (opcional, para migração de banco) -->
    <dependency>
        <groupId>org.flywaydb</groupId>
        <artifactId>flyway-core</artifactId>
    </dependency>
    <dependency>
        <groupId>org.flywaydb</groupId>
        <artifactId>flyway-mysql</artifactId>
    </dependency>
    
    <!-- SpringDoc OpenAPI (Swagger) -->
    <dependency>
        <groupId>org.springdoc</groupId>
        <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
        <version>2.2.0</version>
    </dependency>
    
    <!-- Spring Boot Starter Test -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-test</artifactId>
        <scope>test</scope>
    </dependency>
</dependencies>
```

---

## 15. Checklist de Implementação

### Passo a Passo:

- [ ] **1. Atualizar dependências** no `pom.xml`
- [ ] **2. Criar entidade** `Address.java`
- [ ] **3. Atualizar entidade** `Client.java` (adicionar relacionamento)
- [ ] **4. Criar DTOs**: `AddressDTO.java` e `ClientWithAddressesDTO.java`
- [ ] **5. Criar repository** `AddressRepository.java`
- [ ] **6. Criar service** `AddressService.java`
- [ ] **7. Criar controller** `AddressController.java`
- [ ] **8. Criar exceções** customizadas e handler global
- [ ] **9. Criar script SQL** de migração (Flyway)
- [ ] **10. Configurar** `application.properties`
- [ ] **11. Atualizar** `RentalService.java` (validação de endereço)
- [ ] **12. Configurar Swagger** (opcional)
- [ ] **13. Criar testes** unitários
- [ ] **14. Testar endpoints** no Postman/Insomnia
- [ ] **15. Integrar** com o Angular

---

## 16. Integração Angular ↔ Spring Boot

### AddressService.ts (Angular)
```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Address } from '../models/data.model';

@Injectable({
  providedIn: 'root'
})
export class AddressApiService {
  
  private apiUrl = 'http://localhost:8080/api';
  
  constructor(private http: HttpClient) { }
  
  getClientAddresses(clientId: number): Observable<Address[]> {
    return this.http.get<Address[]>(`${this.apiUrl}/clients/${clientId}/addresses`);
  }
  
  getAddressById(clientId: number, addressId: number): Observable<Address> {
    return this.http.get<Address>(`${this.apiUrl}/clients/${clientId}/addresses/${addressId}`);
  }
  
  createAddress(clientId: number, address: Address): Observable<Address> {
    return this.http.post<Address>(`${this.apiUrl}/clients/${clientId}/addresses`, address);
  }
  
  updateAddress(clientId: number, addressId: number, address: Address): Observable<Address> {
    return this.http.put<Address>(`${this.apiUrl}/clients/${clientId}/addresses/${addressId}`, address);
  }
  
  deleteAddress(clientId: number, addressId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/clients/${clientId}/addresses/${addressId}`);
  }
  
  setDefaultAddress(clientId: number, addressId: number): Observable<Address> {
    return this.http.patch<Address>(`${this.apiUrl}/clients/${clientId}/addresses/${addressId}/set-default`, {});
  }
}
```

---

## 17. Considerações Finais

### Segurança (para implementar depois):
1. Adicionar Spring Security
2. Implementar JWT Authentication
3. Validar que o usuário só pode acessar seus próprios endereços
4. Adicionar roles (ADMIN, USER)

### Performance:
1. Adicionar cache para endereços (@Cacheable)
2. Usar paginação para listas grandes
3. Implementar lazy loading no relacionamento Client ↔ Address

### Logs:
1. Adicionar SLF4J/Logback
2. Logar operações críticas (criação, atualização, deleção)
3. Logar tentativas de acesso não autorizado

---

**Total de arquivos Java a criar:** 11  
**Total de arquivos SQL:** 1  
**Tempo estimado de implementação:** 4-6 horas  
**Complexidade:** Média

✅ **Pronto para implementação no Spring Boot!**
