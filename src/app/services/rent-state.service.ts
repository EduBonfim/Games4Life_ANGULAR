import { Injectable } from '@angular/core';

export interface RentState {
  selectedConsoleId: string | null;
  selectedConsoleName: string | null;
  selectedPlan: string | null;
  selectedGameIds: string[];
  selectedAccessoryIds: string[];
  purchaseOption: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class RentStateService {
  private state: RentState = {
    selectedConsoleId: null,
    selectedConsoleName: null,
    selectedPlan: null,
    selectedGameIds: [],
    selectedAccessoryIds: [],
    purchaseOption: false
  };

  constructor() {}

  getState(): RentState {
    return { ...this.state };
  }

  setState(state: Partial<RentState>): void {
    this.state = { ...this.state, ...state };
  }

  updateConsole(consoleId: string | null, consoleName: string | null): void {
    this.state.selectedConsoleId = consoleId;
    this.state.selectedConsoleName = consoleName;
  }

  updatePlan(plan: string | null): void {
    this.state.selectedPlan = plan;
    // Resetar opção de compra se não for plano Anual
    if (plan !== 'Anual') {
      this.state.purchaseOption = false;
    }
  }

  updateGames(gameIds: string[]): void {
    this.state.selectedGameIds = [...gameIds];
  }

  updateAccessories(accessoryIds: string[]): void {
    this.state.selectedAccessoryIds = [...accessoryIds];
  }

  updatePurchaseOption(purchase: boolean): void {
    this.state.purchaseOption = purchase;
  }

  clearState(): void {
    this.state = {
      selectedConsoleId: null,
      selectedConsoleName: null,
      selectedPlan: null,
      selectedGameIds: [],
      selectedAccessoryIds: [],
      purchaseOption: false
    };
  }
}
