import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';
import { Client, Rental, Game, Console, Accessory, Address } from '../../models/data.model';
import { Router } from '@angular/router';
import { cepValidator } from '../../validators/cep.validator';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-user-area',
  templateUrl: './user-area.component.html',
  styleUrls: ['./user-area.component.css']
})
export class UserAreaComponent implements OnInit {
  currentUser: Client | null = null;
  editForm: FormGroup;
  passwordForm: FormGroup;
  isEditing = false;
  userRentals: Rental[] = [];
  // Endereços
  addressForm!: FormGroup;
  addresses: Address[] = [];
  editingAddressIndex: number | null = null;
  cepLookupLoading = false;
  cepLookupError: string | null = null;
  
  // Para exibição amigável dos dados
  games: Game[] = [];
  consoles: Console[] = [];
  accessories: Accessory[] = [];

  constructor(
    private dataService: DataService,
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router,
    private http: HttpClient
  ) {
    this.editForm = this.fb.group({
      name: ['', Validators.required],
      cpf: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  ngOnInit(): void {
    // Carregar usuário atual do localStorage (salvo após login e aluguel)
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        this.currentUser = JSON.parse(savedUser);
        this.populateForm();
        this.initAddressSection();
        this.loadUserRentals();
      } catch (e) {
        console.error('Erro ao carregar usuário:', e);
        this.router.navigate(['/login']);
      }
    } else {
      // Se não houver usuário salvo, redirecionar para login
      this.router.navigate(['/login']);
    }

    // Carregar dados para exibição
    this.games = this.dataService.getGames();
    this.consoles = this.dataService.getConsoles();
    this.accessories = this.dataService.getAccessories();
  }

  populateForm(): void {
    if (this.currentUser) {
      this.editForm.patchValue({
        name: this.currentUser.name,
        cpf: this.currentUser.cpf,
        email: this.currentUser.email,
        phone: this.currentUser.phone
      });
    }
  }

  loadUserRentals(): void {
    if (!this.currentUser) return;
    const allRentals = this.dataService.getRentals();
    // Filtrar aluguéis do usuário atual pelo CPF
    this.userRentals = allRentals.filter(r => r.client.cpf === this.currentUser!.cpf);
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      // Se cancelar edição, restaurar valores originais
      this.populateForm();
    }
  }

  saveChanges(): void {
    if (this.editForm.invalid) {
      alert('Por favor, preencha todos os campos corretamente.');
      return;
    }

    const updatedUser: Client = { ...this.currentUser!, ...this.editForm.value, addresses: this.addresses };

    // Validar que CPF não foi alterado (CPF é unique e imutável)
    if (updatedUser.cpf !== this.currentUser?.cpf) {
      alert('Não é permitido alterar o CPF.');
      this.editForm.patchValue({ cpf: this.currentUser?.cpf });
      return;
    }

    // Atualizar no localStorage
    this.currentUser = updatedUser;
    localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

    // Atualizar registro na lista de clientes (se existir)
    const rawClients = localStorage.getItem('clients') || '[]';
    const clients: any[] = JSON.parse(rawClients);
    const idx = clients.findIndex(c => c.cpf === this.currentUser!.cpf);
    if (idx !== -1) {
      const prev = clients[idx];
      clients[idx] = { ...prev, name: updatedUser.name, email: updatedUser.email, phone: updatedUser.phone, addresses: this.addresses };
      localStorage.setItem('clients', JSON.stringify(clients));
    }

    // Atualizar nome de todos os aluguéis do usuário no histórico
    const allRentals = this.dataService.getRentals();
    const updatedRentals = allRentals.map(r => 
      r.client.cpf === this.currentUser!.cpf 
        ? { ...r, client: this.currentUser! }
        : r
    );
    // Salvar aluguéis atualizados
    const rentalsKey = 'alugueis';
    localStorage.setItem(rentalsKey, JSON.stringify(updatedRentals));

    alert('Informações atualizadas com sucesso!');
    this.isEditing = false;
    this.loadUserRentals(); // Recarregar histórico
  }

  // ===== Endereço (Meu endereço) =====
  initAddressSection(): void {
    try {
      this.addresses = Array.isArray(this.currentUser?.addresses) ? [...(this.currentUser!.addresses as Address[])] : [];
    } catch { this.addresses = []; }
    this.addressForm = this.fb.group({
      address: ['', Validators.required],
      number: ['', Validators.required],
      district: ['', Validators.required],
      cep: ['', [Validators.required, cepValidator()]],
      city: ['', [Validators.required]],
      uf: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
      reference: ['', [Validators.maxLength(100)]],
      type: ['Casa', Validators.required],
      isDefault: [false]
    });
  }

  onCepInput(ev: Event): void {
    const input = ev.target as HTMLInputElement | null;
    if (!input) return;
    const digits = (input.value || '').replace(/\D/g, '').slice(0, 8);
    let out = digits;
    if (digits.length > 5) out = digits.slice(0,5) + '-' + digits.slice(5);
    this.addressForm.get('cep')?.setValue(out, { emitEvent: false });

    if (digits.length === 8) {
      this.lookupCep(digits);
    } else {
      this.cepLookupError = null;
    }
  }

  private lookupCep(digitsOnlyCep: string): void {
    this.cepLookupLoading = true;
    this.cepLookupError = null;
    this.http.get<any>(`https://viacep.com.br/ws/${digitsOnlyCep}/json/`).subscribe({
      next: (data) => {
        this.cepLookupLoading = false;
        if (data && !data.erro) {
          if (data.logradouro) this.addressForm.get('address')?.setValue(data.logradouro);
          if (data.bairro) this.addressForm.get('district')?.setValue(data.bairro);
          if (data.localidade) this.addressForm.get('city')?.setValue(data.localidade);
          if (data.uf) this.addressForm.get('uf')?.setValue(data.uf);
        } else {
          this.cepLookupError = 'CEP não encontrado';
        }
      },
      error: () => {
        this.cepLookupLoading = false;
        this.cepLookupError = 'Falha ao consultar CEP';
      }
    });
  }

  editAddress(i: number): void {
    this.editingAddressIndex = i;
    const a = this.addresses[i];
    this.addressForm.setValue({
      address: a.address || '',
      number: a.number || '',
      district: a.district || '',
      cep: a.cep || '',
      city: a.city || '',
      uf: a.uf || '',
      reference: a.reference || '',
      type: a.type || 'Casa',
      isDefault: !!a.default
    });
  }

  removeAddress(i: number): void {
    this.addresses = this.addresses.filter((_, k) => k !== i);
    this.persistAddresses();
  }

  addOrUpdateAddress(): void {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }
    const formVal = this.addressForm.value as any;
    const newAddr: Address = {
      address: formVal.address,
      number: formVal.number,
      district: formVal.district,
      cep: formVal.cep,
      city: formVal.city,
      uf: (formVal.uf || '').toUpperCase(),
      reference: formVal.reference || '',
      type: formVal.type,
      default: !!formVal.isDefault
    };
    if (this.editingAddressIndex !== null) {
      this.addresses[this.editingAddressIndex] = newAddr;
    } else {
      if (this.addresses.length >= 2) { alert('Você pode cadastrar no máximo 2 endereços.'); return; }
      // se for o primeiro endereço, torná-lo padrão automaticamente, a menos que indicado o contrário
      if (this.addresses.length === 0 && newAddr.default !== false) newAddr.default = true;
      this.addresses.push(newAddr);
    }
    // garantir unicidade do padrão
    if (newAddr.default) {
      const idx = this.editingAddressIndex !== null ? this.editingAddressIndex : this.addresses.length - 1;
      this.addresses = this.addresses.map((ad, i) => ({ ...ad, default: i === idx }));
    }
    this.addressForm.reset({ address: '', number: '', district: '', cep: '', reference: '', type: 'Casa', isDefault: false });
    this.editingAddressIndex = null;
    this.persistAddresses();
  }

  private persistAddresses(): void {
    if (!this.currentUser) return;
    const updated = { ...this.currentUser, addresses: this.addresses };
    this.currentUser = updated;
    localStorage.setItem('currentUser', JSON.stringify(updated));
    const raw = localStorage.getItem('clients') || '[]';
    const clients: any[] = JSON.parse(raw);
    const idx = clients.findIndex(c => c.cpf === updated.cpf);
    if (idx !== -1) {
      clients[idx] = { ...clients[idx], addresses: this.addresses };
      localStorage.setItem('clients', JSON.stringify(clients));
    }
  }

  changePassword(): void {
    if (!this.currentUser) return;
    if (this.passwordForm.invalid) {
      alert('Preencha a senha atual e a nova senha (mín. 4 caracteres).');
      return;
    }
    const { currentPassword, newPassword } = this.passwordForm.value;
    const ok = this.authService.changePasswordByCpf(this.currentUser.cpf, currentPassword, newPassword);
    if (!ok) {
      alert('Senha atual incorreta. Tente novamente.');
      return;
    }
    alert('Senha alterada com sucesso!');
    this.passwordForm.reset();
  }

  // Função auxiliar para obter nome do console
  getConsoleName(consoleId: string): string {
    const console = this.consoles.find(c => c.id === consoleId);
    return console ? console.name : consoleId;
  }

  // Função auxiliar para obter nomes dos jogos
  getGameNames(gameIds: string[]): string {
    return gameIds
      .map(id => {
        const game = this.games.find(g => g.id === id);
        return game ? game.name : id;
      })
      .join(', ') || '-';
  }

  // Função auxiliar para obter nomes dos acessórios
  getAccessoryNames(accessoryIds: string[]): string {
    return accessoryIds
      .map(id => {
        const acc = this.accessories.find(a => a.id === id);
        return acc ? acc.name : id;
      })
      .join(', ') || '-';
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.authService.logout();
  }
}
