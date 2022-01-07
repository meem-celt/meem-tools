import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SimulationComponent } from './simulation/simulation.component';

const routes: Routes = [
    {path: '', component: SimulationComponent },
    {path: '**', redirectTo: 'login'}
  ];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SimulationRoutingModule { }