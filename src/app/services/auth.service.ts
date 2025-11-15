import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { isValidCPF } from '../validators/cpf.validator';

export type UserType = 'admin' | 'cliente';
export type RegisterResult = { success: true } | { success: false; reason: 'invalid-cpf' | 'duplicate-cpf' | 'duplicate-username' };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly LOGGED_IN_KEY = 'loggedIn';
  private readonly USER_TYPE_KEY = 'userType';
  private readonly VALID_USERNAME = 'admin';
  private readonly VALID_PASSWORD = '1234';

  constructor(private router: Router) { }

  isLoggedIn(): boolean {
    return localStorage.getItem(this.LOGGED_IN_KEY) === 'true';
  }

  getUserType(): UserType | null {
    const type = localStorage.getItem(this.USER_TYPE_KEY) as UserType | null;
    return type;
  }

  isAdmin(): boolean {
    return this.getUserType() === 'admin';
  }

  isCliente(): boolean {
    return this.getUserType() === 'cliente';
  }

  login(username: string, password: string): boolean {
    // Admin fixo
    if (username === this.VALID_USERNAME && password === this.VALID_PASSWORD) {
      localStorage.setItem(this.LOGGED_IN_KEY, 'true');
      localStorage.setItem(this.USER_TYPE_KEY, 'admin');
      localStorage.setItem('currentUser', JSON.stringify({ name: 'Admin', cpf: '', email: '', phone: '', username: 'admin' }));
      return true;
    }

    // Login de cliente por nome de usuário e senha
    try {
      const raw = localStorage.getItem('clients') || '[]';
      const clients: any[] = JSON.parse(raw);
      const found = clients.find(c => (c.username || '').toLowerCase() === (username || '').toLowerCase());
      if (found && found.password === password) {
        localStorage.setItem(this.LOGGED_IN_KEY, 'true');
        localStorage.setItem(this.USER_TYPE_KEY, 'cliente');
        localStorage.setItem('currentUser', JSON.stringify(found));
        return true;
      }
    } catch {
      // Ignorar erros de parse e tratar como falha de login
    }
    return false;
  }

  // Registrar novo cliente (usuário comum)
  registerCliente(name: string, cpf: string, email: string, phone: string, username: string, password: string): RegisterResult {
    // validar CPF real
    if (!isValidCPF(cpf)) {
      return { success: false, reason: 'invalid-cpf' };
    }
    // Verificar se CPF já existe
    const existingClients = localStorage.getItem('clients') || '[]';
    const clients = JSON.parse(existingClients);
    
    if (clients.some((c: any) => c.cpf === cpf)) {
      return { success: false, reason: 'duplicate-cpf' }; // CPF já existe
    }
    // Verificar se username já existe
    if (clients.some((c: any) => (c.username || '').toLowerCase() === username.toLowerCase())) {
      return { success: false, reason: 'duplicate-username' }; // username já existe
    }

    // Salvar novo cliente
    const newClient = { name, cpf, email, phone, username, password, addresses: [] as any[] };
    clients.push(newClient);
    localStorage.setItem('clients', JSON.stringify(clients));

    // Fazer login como cliente
    localStorage.setItem(this.LOGGED_IN_KEY, 'true');
    localStorage.setItem(this.USER_TYPE_KEY, 'cliente');
    localStorage.setItem('currentUser', JSON.stringify(newClient));

    return { success: true };
  }

  /**
   * Altera a senha de um cliente identificado pelo CPF, desde que a senha atual esteja correta.
   * Retorna true em caso de sucesso e false quando CPF não encontrado ou senha atual incorreta.
   */
  changePasswordByCpf(cpf: string, currentPassword: string, newPassword: string): boolean {
    const raw = localStorage.getItem('clients') || '[]';
    const clients: any[] = JSON.parse(raw);
    const idx = clients.findIndex(c => c.cpf === cpf);
    if (idx === -1) {
      return false;
    }
    const client = clients[idx];
    // Se o cliente não possuir senha cadastrada ainda, considerar como incorreta
    if (!client.password || client.password !== currentPassword) {
      return false;
    }
    clients[idx] = { ...client, password: newPassword };
    localStorage.setItem('clients', JSON.stringify(clients));

    // Atualizar currentUser, se for o mesmo CPF
    const saved = localStorage.getItem('currentUser');
    if (saved) {
      try {
        const cu = JSON.parse(saved);
        if (cu && cu.cpf === cpf) {
          const updated = { ...cu, password: newPassword };
          localStorage.setItem('currentUser', JSON.stringify(updated));
        }
      } catch {}
    }
    return true;
  }

  logout(): void {
    localStorage.removeItem(this.LOGGED_IN_KEY);
    localStorage.removeItem(this.USER_TYPE_KEY);
    localStorage.removeItem('currentUser');
    this.router.navigate(['/home']);
  }
}