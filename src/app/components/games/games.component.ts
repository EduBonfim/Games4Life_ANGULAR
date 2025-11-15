import { Component, OnInit } from '@angular/core';
import { Game } from '../../models/data.model';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-games',
  templateUrl: './games.component.html',
})
export class GamesComponent implements OnInit {
  games: Game[] = [];
  selectedConsoleFilter: string | null = null;

  // Consoles disponíveis (exclui 'all')
  get availableConsoles(): string[] {
    const set = new Set<string>();
    this.games.forEach(g => { if (g.console && g.console !== 'all') set.add(g.console); });
    return Array.from(set.values()).sort();
  }

  get filteredGames(): Game[] {
    if (!this.selectedConsoleFilter) { return this.games; }
    return this.games.filter(g => g.console === this.selectedConsoleFilter || g.console === 'all');
  }

  onConsoleFilterChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    const value = target && typeof target.value === 'string' ? target.value : '';
    this.selectedConsoleFilter = value || null;
  }

  constructor(private dataService: DataService) { }

  ngOnInit(): void {
    this.games = this.dataService.getGames();
  }
}