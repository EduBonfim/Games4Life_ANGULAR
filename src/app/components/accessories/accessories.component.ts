import { Component, OnInit } from '@angular/core';
import { Accessory } from '../../models/data.model';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-accessories',
  templateUrl: './accessories.component.html',
})
export class AccessoriesComponent implements OnInit {
  accessories: Accessory[] = [];

  constructor(private dataService: DataService) { }

  ngOnInit(): void {
    this.accessories = this.dataService.getAccessories();
  }
}