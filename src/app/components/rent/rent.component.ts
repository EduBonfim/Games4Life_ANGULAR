import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { RentStateService } from '../../services/rent-state.service';
import { Game, Accessory, Console } from '../../models/data.model';

@Component({
  selector: 'app-rent',
  templateUrl: './rent.component.html',
  styleUrls: ['./rent.component.css']
})
export class RentComponent implements OnInit, OnDestroy {
  consoles: Console[] = [];
  games: Game[] = [];
  accessories: Accessory[] = [];
  
  selectedConsoleId: string | null = null;
  selectedConsoleName: string | null = null;
  selectedPlan: string | null = null;
  selectedGameIds: string[] = [];
  selectedAccessoryIds: string[] = [];
  purchaseOption = false;
  totalPrice = 0;
  showDetails = false;

  // Filtro por letra inicial dos jogos
  selectedLetter: string | null = null;

  // Paginação
  pageSize = 8;
  consolesPageSize = 4;
  consolesPage = 1;
  gamesPage = 1;
  accessoriesPage = 1;
  private consolesPollTimer: any = null;
  private lastConsolesCount = 0;

  // Retorna a lista de jogos filtrada pelo console selecionado (ou todos se nenhum selecionado)
  get filteredGames(): Game[] {
    const byConsole = !this.selectedConsoleId
      ? this.games
      : this.games.filter(g => g.console === 'all' || g.console === this.selectedConsoleId);
    const byLetter = this.selectedLetter
      ? byConsole.filter(g => g.name?.trim().toUpperCase().startsWith(this.selectedLetter as string))
      : byConsole;
    return byLetter;
  }

  // Letras disponíveis com base no filtro atual por console
  get availableLetters(): string[] {
    const letters = new Set<string>();
    const list = !this.selectedConsoleId
      ? this.games
      : this.games.filter(g => g.console === 'all' || g.console === this.selectedConsoleId);
    list.forEach(g => {
      const ch = (g.name || '').trim().charAt(0).toUpperCase();
      if (ch >= 'A' && ch <= 'Z') letters.add(ch);
    });
    return Array.from(letters).sort();
  }

  get gamesTotalPages(): number { return Math.max(1, Math.ceil(this.filteredGames.length / this.pageSize)); }

  get pagedGames(): Game[] {
    const start = (this.gamesPage - 1) * this.pageSize;
    return this.filteredGames.slice(start, start + this.pageSize);
  }

  // Filtra acessórios pelo console selecionado (ou retorna todos se nenhum selecionado)
  get filteredAccessories(): Accessory[] {
    if (!this.selectedConsoleId) { return this.accessories; }
    return this.accessories.filter(a => !a.console || a.console === 'all' || a.console === this.selectedConsoleId);
  }

  get accessoriesTotalPages(): number { return Math.max(1, Math.ceil(this.filteredAccessories.length / this.pageSize)); }

  get pagedAccessories(): Accessory[] {
    const start = (this.accessoriesPage - 1) * this.pageSize;
    return this.filteredAccessories.slice(start, start + this.pageSize);
  }

  // Paginação helpers
  range(n: number): number[] { return Array.from({ length: n }, (_, i) => i + 1); }

  // Paginação de consoles
  get consolesTotalPages(): number { return Math.max(1, Math.ceil(this.consoles.length / this.consolesPageSize)); }
  get pagedConsoles(): Console[] {
    const start = (this.consolesPage - 1) * this.consolesPageSize;
    return this.consoles.slice(start, start + this.consolesPageSize);
  }
  prevConsoles(): void { this.consolesPage = Math.max(1, this.consolesPage - 1); }
  nextConsoles(): void { this.consolesPage = Math.min(this.consolesTotalPages, this.consolesPage + 1); }
  setConsolesPage(p: number): void { this.consolesPage = Math.min(Math.max(1, p), this.consolesTotalPages); }

  prevGames(): void { this.gamesPage = Math.max(1, this.gamesPage - 1); }
  nextGames(): void { this.gamesPage = Math.min(this.gamesTotalPages, this.gamesPage + 1); }
  setGamesPage(p: number): void { this.gamesPage = Math.min(Math.max(1, p), this.gamesTotalPages); }

  prevAccessories(): void { this.accessoriesPage = Math.max(1, this.accessoriesPage - 1); }
  nextAccessories(): void { this.accessoriesPage = Math.min(this.accessoriesTotalPages, this.accessoriesPage + 1); }
  setAccessoriesPage(p: number): void { this.accessoriesPage = Math.min(Math.max(1, p), this.accessoriesTotalPages); }

  setLetter(letter: string | null): void {
    this.selectedLetter = letter;
    this.gamesPage = 1;
  }

  onLetterChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    const value = target && typeof target.value === 'string' ? target.value : '';
    this.setLetter(value || null);
  }

  constructor(
    private dataService: DataService,
    private fb: FormBuilder,
    private router: Router,
    private rentStateService: RentStateService
  ) {
  }

  ngOnInit(): void {
    this.consoles = this.dataService.getConsoles();
    this.games = this.dataService.getGames();
    this.accessories = this.dataService.getAccessories();
    
    // Restaurar estado salvo
    const savedState = this.rentStateService.getState();
    this.selectedConsoleId = savedState.selectedConsoleId;
    this.selectedConsoleName = savedState.selectedConsoleName;
    this.selectedPlan = savedState.selectedPlan;
    this.selectedGameIds = [...savedState.selectedGameIds];
    this.selectedAccessoryIds = [...savedState.selectedAccessoryIds];
    this.purchaseOption = savedState.purchaseOption;
    
    // Se houver console pré-selecionado (ex.: vindo da Home), garantir compatibilidade dos itens já escolhidos
    if (this.selectedConsoleId) {
      const allowedGameIds = this.filteredGames.map(g => g.id);
      this.selectedGameIds = this.selectedGameIds.filter(id => allowedGameIds.includes(id));
      const allowedAccessoryIds = this.filteredAccessories.map(a => a.id);
      this.selectedAccessoryIds = this.selectedAccessoryIds.filter(id => allowedAccessoryIds.includes(id));
      // sincronizar serviço após o ajuste
      this.rentStateService.updateGames(this.selectedGameIds);
      this.rentStateService.updateAccessories(this.selectedAccessoryIds);
    }
    
    // Garantir páginas válidas ao carregar dados
    this.consolesPage = 1;
    this.gamesPage = 1;
    this.accessoriesPage = 1;
    
    // Recalcular total com base no estado restaurado
    this.updateTotal();

    // Guardar contagem inicial e iniciar polling para detectar novos consoles adicionados
    this.lastConsolesCount = this.consoles.length;
    this.consolesPollTimer = setInterval(() => {
      try {
        const raw = localStorage.getItem('consoles');
        if (!raw) { return; }
        const parsed: Console[] = JSON.parse(raw);
        const newCount = parsed.length;
        if (newCount !== this.lastConsolesCount) {
          const increased = newCount > this.lastConsolesCount;
          this.consoles = parsed;
          // Se aumentou, ir para a última página; se diminuiu, ajustar página se necessário
          if (increased) {
            this.setConsolesPage(this.consolesTotalPages);
          } else if (this.consolesPage > this.consolesTotalPages) {
            this.setConsolesPage(this.consolesTotalPages);
          }
          this.lastConsolesCount = newCount;
        }
      } catch { /* ignore parse errors */ }
    }, 1500);
  }

  ngOnDestroy(): void {
    if (this.consolesPollTimer) {
      clearInterval(this.consolesPollTimer);
      this.consolesPollTimer = null;
    }
  }

  selectConsole(consoleId: string): void {
    if (this.selectedConsoleId === consoleId) {
      this.selectedConsoleId = null;
      this.selectedConsoleName = null;
    } else {
      this.selectedConsoleId = consoleId;
      const selectedConsole = this.consoles.find(c => c.id === consoleId);
      this.selectedConsoleName = selectedConsole ? selectedConsole.name : null;
    }
    // Quando trocar o console, resetar paginação de jogos e acessórios
    this.gamesPage = 1;
    this.accessoriesPage = 1;
    // Resetar filtro por letra ao trocar de console
    this.selectedLetter = null;
    // Remover jogos e acessórios selecionados que não são compatíveis com o console agora selecionado
    const allowedGameIds = this.filteredGames.map(g => g.id);
    this.selectedGameIds = this.selectedGameIds.filter(id => allowedGameIds.includes(id));
    const allowedAccessoryIds = this.filteredAccessories.map(a => a.id);
    this.selectedAccessoryIds = this.selectedAccessoryIds.filter(id => allowedAccessoryIds.includes(id));
    
    // Salvar estado
    this.rentStateService.updateConsole(this.selectedConsoleId, this.selectedConsoleName);
    this.rentStateService.updateGames(this.selectedGameIds);
    this.rentStateService.updateAccessories(this.selectedAccessoryIds);
    
    this.updateTotal();
  }

  selectPlan(plan: string): void {
    this.selectedPlan = this.selectedPlan === plan ? null : plan;
    // Desmarcar a opção de compra se o plano não for Anual
    if (this.selectedPlan !== 'Anual') {
      this.purchaseOption = false;
    }
    
    // Salvar estado
    this.rentStateService.updatePlan(this.selectedPlan);
    this.rentStateService.updatePurchaseOption(this.purchaseOption);
    
    this.updateTotal();
  }

  toggleGame(gameId: string): void {
    const index = this.selectedGameIds.indexOf(gameId);
    if (index > -1) { this.selectedGameIds.splice(index, 1); } 
    else { this.selectedGameIds.push(gameId); }
    
    // Salvar estado
    this.rentStateService.updateGames(this.selectedGameIds);
    
    this.updateTotal();
  }

  toggleAccessory(accessoryId: string): void {
    const index = this.selectedAccessoryIds.indexOf(accessoryId);
    if (index > -1) { this.selectedAccessoryIds.splice(index, 1); } 
    else { this.selectedAccessoryIds.push(accessoryId); }
    
    // Salvar estado
    this.rentStateService.updateAccessories(this.selectedAccessoryIds);
    
    this.updateTotal();
  }

  onPurchaseOptionChange(event: Event): void {
    this.purchaseOption = (event.target as HTMLInputElement).checked;
    
    // Salvar estado
    this.rentStateService.updatePurchaseOption(this.purchaseOption);
    
    this.updateTotal();
  }

  updateTotal(): void {
    this.totalPrice = this.dataService.calculateTotal(
      this.selectedConsoleId, this.selectedPlan, this.selectedGameIds, this.selectedAccessoryIds, this.purchaseOption
    );
  }

  finalizeRental(): void {
    if (!this.selectedConsoleId || !this.selectedPlan) {
      alert('Por favor, selecione um console e um plano.');
      return;
    }

      const currentUserJson = localStorage.getItem('currentUser');
      if (!currentUserJson) {
        alert('Você precisa estar logado para finalizar o aluguel.');
        this.router.navigate(['/login'], { queryParams: { redirect: 'rent' } });
        return;
      }

      const currentUser = JSON.parse(currentUserJson);
      const addrs = Array.isArray(currentUser?.addresses) ? currentUser.addresses : [];
      if (!addrs || addrs.length === 0) {
        alert('Cadastre um endereço para concluir o aluguel.');
        this.router.navigate(['/user-area']);
        return;
      }

      this.dataService.finalizeRental(
        currentUser, this.selectedConsoleId, this.selectedPlan, this.selectedGameIds, this.selectedAccessoryIds, this.purchaseOption, this.totalPrice
      );

    // Limpar estado após finalizar aluguel
    this.rentStateService.clearState();
    
    alert('Aluguel finalizado com sucesso! Entraremos em contato para combinar a entrega.');
    this.router.navigate(['/home']);
  }

  // Preço do plano exposto para o template
  planPrice(plan: 'Semanal' | 'Mensal' | 'Anual'): number {
    return this.dataService.getPlanPrice(plan);
  }

  // Métodos para modal de detalhes
  toggleDetails(): void {
    this.showDetails = !this.showDetails;
  }

  getSelectedConsole(): Console | undefined {
    return this.consoles.find(c => c.id === this.selectedConsoleId);
  }

  getSelectedGames(): Game[] {
    return this.games.filter(g => this.selectedGameIds.includes(g.id));
  }

  getSelectedAccessories(): Accessory[] {
    return this.accessories.filter(a => this.selectedAccessoryIds.includes(a.id));
  }
}