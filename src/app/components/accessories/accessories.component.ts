import { Component, OnInit } from '@angular/core';
import { Accessory } from '../../models/data.model';
import { DataService } from '../../services/data.service';
import { RentStateService } from '../../services/rent-state.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-accessories',
  templateUrl: './accessories.component.html',
})
export class AccessoriesComponent implements OnInit {
  accessories: Accessory[] = [];
  selectedAccessoryIds: string[] = [];
  selectedConsoleName: string | null = null;
  selectedConsoleId: string | null = null;

  get filteredAccessories(): Accessory[] {
    if (!this.selectedConsoleId) { return this.accessories; }
    return this.accessories.filter(a => !a.console || a.console === 'all' || a.console === this.selectedConsoleId);
  }

  constructor(
    private dataService: DataService,
    private rentState: RentStateService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.accessories = this.dataService.getAccessories();
    this.selectedAccessoryIds = [...this.rentState.getState().selectedAccessoryIds];
    
    // Carregar console selecionado do estado de aluguel
    const savedState = this.rentState.getState();
    this.selectedConsoleId = savedState.selectedConsoleId;
    this.selectedConsoleName = savedState.selectedConsoleName;
  }

  isSelected(id: string): boolean {
    return this.selectedAccessoryIds.includes(id);
  }

  toggleSelect(accessory: Accessory): void {
    const idx = this.selectedAccessoryIds.indexOf(accessory.id);
    if (idx > -1) {
      this.selectedAccessoryIds.splice(idx, 1);
    } else {
      this.selectedAccessoryIds.push(accessory.id);
    }
    this.rentState.updateAccessories(this.selectedAccessoryIds);
  }

  goToRent(): void {
    this.router.navigate(['/rent']);
  }
}