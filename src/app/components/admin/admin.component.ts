import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';
import { Client, Rental, Console, Game, Accessory } from '../../models/data.model';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  
  addGameForm: FormGroup;
  addAccessoryForm: FormGroup;
  addConsoleForm: FormGroup;
  
  clients: Client[] = [];
  rentals: Rental[] = [];
  consoles: Console[] = [];
  games: Game[] = [];
  accessories: Accessory[] = [];

  // Filtros e exibição de aluguéis
  selectedClientCpf: string = 'all';
  selectedConsoleId: string = 'all';
  dateFrom: string | null = null; // formato YYYY-MM-DD
  dateTo: string | null = null;   // formato YYYY-MM-DD

  // Paginação
  pageSize = 6;
  currentPage = 1;

  constructor(
    private fb: FormBuilder,
    private dataService: DataService,
    private authService: AuthService
  ) {
    this.addGameForm = this.fb.group({
      name: ['', Validators.required],
      price: [null, [Validators.required, Validators.min(1)]],
      image: ['', Validators.required],
      console: ['all', Validators.required]
    });

    this.addAccessoryForm = this.fb.group({
      name: ['', Validators.required],
      price: [null, [Validators.required, Validators.min(1)]],
      image: ['', Validators.required],
      console: ['all', Validators.required]
    });

    this.addConsoleForm = this.fb.group({
      name: ['', Validators.required],
      price: [null, [Validators.required, Validators.min(1)]],
      image: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadAdminData();
  }

  loadAdminData(): void {
    this.clients = this.dataService.getClients();
    this.rentals = this.dataService.getRentals();
    this.consoles = this.dataService.getConsoles();
    this.games = this.dataService.getGames();
    this.accessories = this.dataService.getAccessories();
  }

  // Calcula tempo restante de um aluguel
  remainingLabel(r: Rental): string {
    if (!r.endDate) return '—';
    const now = new Date();
    const end = new Date(r.endDate);
    const diff = end.getTime() - now.getTime();
    if (diff <= 0) {
      const ago = now.getTime() - end.getTime();
      const d = Math.floor(ago / 86400000);
      const h = Math.floor((ago % 86400000) / 3600000);
      return `Expirado há ${d}d ${h}h`;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    return `Restam ${d}d ${h}h`;
  }

  remainingParts(r: Rental): { expired: boolean; years: number; months: number; days: number; critical: boolean } {
    if (!r.endDate) return { expired: false, years: 0, months: 0, days: 0, critical: false };
    const now = new Date();
    const end = new Date(r.endDate);
    let days = Math.floor((end.getTime() - now.getTime()) / 86400000);
    if (days <= 0) return { expired: true, years: 0, months: 0, days: 0, critical: true };
    const years = Math.floor(days / 365);
    days = days % 365;
    const months = Math.floor(days / 30);
    const remDays = days % 30;
    const critical = years === 0 && months === 0 && remDays < 7;
    return { expired: false, years, months, days: remDays, critical };
  }

  planPrice(plan: string): number { return this.dataService.getPlanPrice(plan); }

  extendRental(rental: Rental, planStr: string, multStr: string): void {
    const mult = parseInt(multStr, 10);
    const plan = planStr || rental.plan;
    if (!mult || mult <= 0) return;
    const updated = this.dataService.extendRental(rental.id, plan, mult);
    if (updated) {
      this.loadAdminData();
      alert('Aluguel estendido com sucesso!');
    } else {
      alert('Falha ao estender aluguel.');
    }
  }

  // Confirma pagamento das extensões
  confirmExtensions(rental: Rental): void {
    const updated = this.dataService.confirmExtensionPayment(rental.id);
    if (updated) {
      this.loadAdminData();
    }
  }

  onAddGame(): void {
    if (this.addGameForm.invalid) {
      this.addGameForm.markAllAsTouched();
      return;
    }
    const name = (this.addGameForm.value.name || '').toString().trim().toLowerCase();
    // checar duplicado por nome (case-insensitive)
    if (this.games.some(g => g.name.trim().toLowerCase() === name)) {
      alert('Já existe um jogo cadastrado com esse nome. Escolha outro nome.');
      return;
    }
    this.dataService.addGame(this.addGameForm.value);
    alert('Jogo cadastrado com sucesso!');
    this.addGameForm.reset({ console: 'all' });
    this.games = this.dataService.getGames();
  }

  onAddAccessory(): void {
    if (this.addAccessoryForm.invalid) {
      this.addAccessoryForm.markAllAsTouched();
      return;
    }
    const name = (this.addAccessoryForm.value.name || '').toString().trim().toLowerCase();
    if (this.accessories.some(a => a.name.trim().toLowerCase() === name)) {
      alert('Já existe um acessório cadastrado com esse nome. Escolha outro nome.');
      return;
    }
    this.dataService.addAccessory(this.addAccessoryForm.value);
    alert('Acessório cadastrado com sucesso!');
    // resetando o formulário com valor padrão para console
    this.addAccessoryForm.reset({ console: 'all' });
    // recarregar lista de accessories para aparecer na interface imediatamente
    this.accessories = this.dataService.getAccessories();
  }

  onAddConsole(): void {
    if (this.addConsoleForm.invalid) {
      this.addConsoleForm.markAllAsTouched();
      return;
    }
    const name = (this.addConsoleForm.value.name || '').toString().trim().toLowerCase();
    if (this.consoles.some(c => c.name.trim().toLowerCase() === name)) {
      alert('Já existe um console cadastrado com esse nome. Escolha outro nome.');
      return;
    }
    this.dataService.addConsole(this.addConsoleForm.value);
    alert('Console cadastrado com sucesso!');
    this.addConsoleForm.reset();
    this.consoles = this.dataService.getConsoles();
  }

  onDeleteConsole(id: string): void {
    if (!confirm('Confirma a exclusão deste console?')) { return; }
    this.dataService.deleteConsole(id);
    this.consoles = this.dataService.getConsoles();
    // if consoles affect rent selection elsewhere, components will read from service when needed
  }

  onDeleteGame(id: string): void {
    if (!confirm('Confirma a exclusão deste jogo?')) { return; }
    this.dataService.deleteGame(id);
    this.games = this.dataService.getGames();
  }

  onDeleteAccessory(id: string): void {
    if (!confirm('Confirma a exclusão deste acessório?')) { return; }
    this.dataService.deleteAccessory(id);
    this.accessories = this.dataService.getAccessories();
  }

  onLogout(): void {
    this.authService.logout();
  }

  // Retorna o nome do console a partir do id (usado na template)
  getConsoleName(id?: string): string {
    if (!id) { return 'Todos'; }
    const found = this.consoles.find(c => c.id === id);
    return found ? found.name : id;
  }

  // Retorna lista de nomes de jogos a partir dos IDs
  getGameNames(ids: string[]): string {
    return (ids || [])
      .map(id => {
        const g = this.games.find(x => x.id === id);
        return g ? g.name : id;
      })
      .join(', ') || '-';
  }

  // Retorna lista de nomes de acessórios a partir dos IDs
  getAccessoryNames(ids: string[]): string {
    return (ids || [])
      .map(id => {
        const a = this.accessories.find(x => x.id === id);
        return a ? a.name : id;
      })
      .join(', ') || '-';
  }

  // Lista filtrada e ordenada (mais recentes primeiro)
  get displayedRentals(): Rental[] {
    let list = [...this.rentals];
    if (this.selectedClientCpf !== 'all') {
      list = list.filter(r => r.client?.cpf === this.selectedClientCpf);
    }
    if (this.selectedConsoleId !== 'all') {
      list = list.filter(r => r.consoleId === this.selectedConsoleId);
    }
    if (this.dateFrom) {
      const from = new Date(`${this.dateFrom}T00:00:00`);
      list = list.filter(r => new Date(r.orderDate).getTime() >= from.getTime());
    }
    if (this.dateTo) {
      const to = new Date(`${this.dateTo}T23:59:59.999`);
      list = list.filter(r => new Date(r.orderDate).getTime() <= to.getTime());
    }
    return list.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
  }

  get displayedCount(): number {
    return this.displayedRentals.length;
  }

  clearFilters(): void {
    this.selectedClientCpf = 'all';
    this.selectedConsoleId = 'all';
    this.dateFrom = null;
    this.dateTo = null;
    this.currentPage = 1;
  }

  // Exporta a lista filtrada/ordenada para CSV
  exportToCsv(): void {
    const rows = this.displayedRentals.map(r => {
      const cliente = r.client?.name || '';
      const cpf = r.client?.cpf || '';
      const console = this.getConsoleName(r.consoleId);
      const plano = r.plan || '';
      const jogos = this.getGameNames(r.gameIds);
      const acessorios = this.getAccessoryNames(r.accessoryIds);
      const opcaoCompra = r.purchaseOption ? 'Sim' : 'Não';
      const total = r.totalPrice?.toFixed(2)?.replace('.', ',');
      const dataHora = new Date(r.orderDate).toLocaleString('pt-BR');
      // endereço padrão do cliente
      let endPadrao = '';
      const addrs = r.client?.addresses || [];
      if (addrs.length) {
        const def = addrs.find(a => (a as any).default) || addrs[0];
        const ref = def.reference ? ` (Ref.: ${def.reference})` : '';
        endPadrao = `${def.type}: ${def.address}, ${def.number} — ${def.district} — ${def.city} / ${def.uf} — CEP ${def.cep}${ref}`;
      }
      return [cliente, cpf, console, plano, jogos, acessorios, opcaoCompra, total, dataHora, endPadrao];
    });

    const header = ['Cliente', 'CPF', 'Console', 'Plano', 'Jogos', 'Acessórios', 'Opção de Compra', 'Total (R$)', 'Data e Hora', 'Endereço Padrão'];
    const escape = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [header, ...rows].map(line => line.map(escape).join(';')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alugueis_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Disparado ao alterar qualquer filtro
  onFiltersChange(): void {
    this.currentPage = 1;
  }

  // Lista paginada baseada na exibida
  get paginatedRentals(): Rental[] {
    const list = this.displayedRentals;
    const totalPages = Math.max(1, Math.ceil(list.length / this.pageSize));
    if (this.currentPage > totalPages) this.currentPage = totalPages;
    const start = (this.currentPage - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.displayedRentals.length / this.pageSize));
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.totalPages) return;
    this.currentPage = p;
  }

  prevPage(): void { this.goToPage(this.currentPage - 1); }
  nextPage(): void { this.goToPage(this.currentPage + 1); }
}