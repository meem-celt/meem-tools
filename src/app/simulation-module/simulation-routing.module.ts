import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SimulationComponent } from './simulation/simulation.component';
import { AuthGuard } from '../_helper/auth.guard';
import { CreateSimulationComponent } from './simulation/create-simulation/create-simulation.component';

const routes: Routes = [
    {path: '', component: SimulationComponent },
    {path: 'createSimulation/:id', component: CreateSimulationComponent },
    {path: '**', redirectTo: 'login'}
  ];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SimulationRoutingModule { }