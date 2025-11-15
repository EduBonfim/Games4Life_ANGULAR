import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { AppRoutingModule } from './app-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { AccessoriesComponent } from './components/accessories/accessories.component';
import { AdminComponent } from './components/admin/admin.component';
import { UserAreaComponent } from './components/user-area/user-area.component';
import { GamesComponent } from './components/games/games.component';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { RentComponent } from './components/rent/rent.component';

@NgModule({
  declarations: [
    AppComponent,
    AccessoriesComponent,
    AdminComponent,
    UserAreaComponent,
    GamesComponent,
    HomeComponent,
    LoginComponent,
    RentComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }